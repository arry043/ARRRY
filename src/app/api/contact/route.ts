import { createHash } from 'node:crypto';
import { NextRequest } from 'next/server';
import {
  CONTACT_MAX_PAYLOAD_BYTES,
  contactInquirySchema,
  getBudgetCurrency,
  getBudgetLabel,
  getServiceLabel,
  getTimelineLabel,
} from '@/lib/contact/schema';
import { apiError, apiOk } from '@/lib/api-response';
import { getServerEnv } from '@/lib/env';
import { AppError, ConfigurationError, ValidationError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { processOutboxItem } from '@/lib/server/contact-outbox';
import {
  checkContactDuplicateFallback,
  checkContactSubmissionRateLimit,
} from '@/lib/server/contact-rate-limit';
import { buildOwnerNotificationEmail } from '@/lib/server/email';
import { normalizeClientIp } from '@/lib/server/rate-limit';
import { verifyTurnstileToken } from '@/lib/server/turnstile';
import { getContactFeatureConfig } from '@/lib/supabase/config';
import { createPublicSupabaseClient } from '@/lib/supabase/public';

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return normalizeClientIp(forwarded);
  }
  return normalizeClientIp(request.headers.get('x-real-ip'));
}

function buildFallbackIdempotencyKey(
  email: string,
  service: string,
  description: string,
): string {
  // Bucket by 5-minute window so accidental double-submits without client key
  // are deduplicated while separate inquiries later remain allowed.
  const bucket = Math.floor(Date.now() / (5 * 60 * 1000));
  const digest = createHash('sha256')
    .update(`${email}|${service}|${description}|${bucket}`)
    .digest('hex')
    .slice(0, 32);
  return `auto-${digest}`;
}

export async function POST(request: NextRequest) {
  try {
    const contactConfig = getContactFeatureConfig();
    if (!contactConfig.contactSubmissionEnabled) {
      throw new ConfigurationError(
        'CONTACT_SUBMISSION_ENABLED must be set to "true" to accept inquiries.',
      );
    }

    const contentLength = Number(request.headers.get('content-length') ?? '0');
    if (Number.isFinite(contentLength) && contentLength > CONTACT_MAX_PAYLOAD_BYTES) {
      throw new ValidationError('Request payload is too large.');
    }

    const rawText = await request.text();
    if (Buffer.byteLength(rawText, 'utf8') > CONTACT_MAX_PAYLOAD_BYTES) {
      throw new ValidationError('Request payload exceeds maximum allowed size.');
    }

    let rawJson: unknown;
    try {
      rawJson = JSON.parse(rawText);
    } catch {
      throw new ValidationError('Invalid JSON request body.');
    }

    const parsed = contactInquirySchema.safeParse(rawJson);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!fieldErrors[key]) fieldErrors[key] = [];
        fieldErrors[key].push(issue.message);
      }
      throw new ValidationError(
        'Please review the highlighted fields and try again.',
        fieldErrors,
      );
    }

    const inquiry = parsed.data;

    // Honeypot check (reject automated bot submissions without revealing details)
    if (inquiry.website && inquiry.website.trim().length > 0) {
      throw new ValidationError('Unable to process this submission.');
    }

    const clientIp = getClientIp(request);
    const rateDecision = await checkContactSubmissionRateLimit(
      clientIp,
      inquiry.normalizedEmail,
    );
    if (!rateDecision.allowed) {
      throw new AppError(
        'RATE_LIMITED',
        'Too many inquiry attempts. Please wait a few minutes before trying again.',
        429,
      );
    }

    if (
      !inquiry.idempotencyKey &&
      (await checkContactDuplicateFallback(
        inquiry.normalizedEmail,
        inquiry.service,
        inquiry.description,
      ))
    ) {
      throw new AppError(
        'RATE_LIMITED',
        'This inquiry was just submitted. Please wait a moment before sending again.',
        429,
      );
    }

    const turnstile = await verifyTurnstileToken(
      inquiry.turnstileToken,
      clientIp === 'unknown' ? undefined : clientIp,
    );
    if (turnstile.enabled && !turnstile.verified) {
      throw new ValidationError(
        'Spam verification failed. Please complete the verification check and try again.',
      );
    }

    const env = getServerEnv();
    const secret = env.CONTACT_RATE_LIMIT_SECRET;
    const ownerEmail = env.CONTACT_OWNER_EMAIL ?? env.CONTACT_RECIPIENT_EMAIL;
    const supabase = createPublicSupabaseClient();

    if (!secret || !ownerEmail || !supabase) {
      throw new ConfigurationError(
        'Contact database persistence or owner email configuration is missing.',
      );
    }

    const serviceName = getServiceLabel(inquiry.service);
    const budgetLabel =
      inquiry.budget === 'not-decided' ? null : getBudgetLabel(inquiry.budget);
    const budgetCurrency = getBudgetCurrency(inquiry.budget);
    const timelineLabel =
      inquiry.timeline === 'not-decided'
        ? null
        : getTimelineLabel(inquiry.timeline);

    // Build notification template with {{REFERENCE_ID}} and {{QUERY_ID}} placeholders
    // which the atomic SQL function replaces with the newly minted values.
    const notificationTemplate = buildOwnerNotificationEmail({
      inquiry,
      referenceId: '{{REFERENCE_ID}}',
      queryId: '{{QUERY_ID}}',
      receivedAt: new Date(),
    });

    const idempotencyKey =
      inquiry.idempotencyKey?.trim() ||
      buildFallbackIdempotencyKey(
        inquiry.normalizedEmail,
        inquiry.service,
        inquiry.description,
      );

    const { data: rpcRows, error: rpcError } = await supabase.rpc(
      'submit_contact_inquiry_atomic',
      {
        p_server_secret: secret,
        p_idempotency_key: idempotencyKey,
        p_full_name: inquiry.name,
        p_email: inquiry.email,
        p_normalized_email: inquiry.normalizedEmail,
        p_phone_e164: inquiry.phoneE164 ?? '',
        p_phone_country: inquiry.phoneCountry ?? '',
        p_service_id: inquiry.service,
        p_service_name: serviceName,
        p_project_description: inquiry.description,
        p_budget_range: budgetLabel ?? '',
        p_budget_currency: budgetCurrency ?? '',
        p_expected_timeline: timelineLabel ?? '',
        p_source: inquiry.source ?? 'website_contact',
        p_source_page: inquiry.sourcePage ?? '/contact',
        p_utm_source: inquiry.utmSource ?? '',
        p_utm_medium: inquiry.utmMedium ?? '',
        p_utm_campaign: inquiry.utmCampaign ?? '',
        p_owner_email: ownerEmail,
        p_notification_subject: notificationTemplate.subject,
        p_notification_text: notificationTemplate.text,
        p_notification_html: notificationTemplate.html ?? notificationTemplate.text,
        p_is_test: false,
      },
    );

    if (rpcError || !Array.isArray(rpcRows) || rpcRows.length === 0) {
      logger.error('Atomic contact inquiry persistence failed', {
        code: rpcError?.code ?? 'UNKNOWN',
      });
      throw new AppError(
        'INTERNAL_ERROR',
        'We could not save your inquiry right now. Please try again shortly.',
        503,
      );
    }

    const result = rpcRows[0] as {
      query_id: string;
      reference_id: string;
      message_id: string | null;
      outbox_id: string | null;
      is_duplicate: boolean;
    };

    // Attempt immediate notification delivery after DB commit.
    // If Resend temporarily fails, the inquiry and outbox job are preserved for retry.
    if (result.outbox_id && !result.is_duplicate) {
      await processOutboxItem(result.outbox_id).catch((err) => {
        logger.warn('Immediate outbox notification attempt threw', {
          outboxId: result.outbox_id,
          reason: err instanceof Error ? err.message : 'unknown',
        });
      });
    }

    logger.info('Project inquiry persisted', {
      service: inquiry.service,
      referenceId: result.reference_id,
      duplicate: result.is_duplicate,
    });

    return apiOk(
      {
        submitted: true,
        referenceId: result.reference_id,
        service: inquiry.service,
        duplicate: result.is_duplicate,
        receivedAt: new Date().toISOString(),
      },
      200,
    );
  } catch (error) {
    return apiError(error);
  }
}
