import { NextRequest } from 'next/server';
import {
  CONTACT_MAX_PAYLOAD_BYTES,
  contactInquirySchema,
} from '@/lib/contact/schema';
import { apiError, apiOk } from '@/lib/api-response';
import { AppError, ValidationError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import {
  buildInquiryEmailMessage,
  createEmailProvider,
} from '@/lib/server/email';
import {
  createDistributedRateLimiter,
  normalizeClientIp,
} from '@/lib/server/rate-limit';
import { verifyTurnstileToken } from '@/lib/server/turnstile';

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return normalizeClientIp(forwarded);
  }
  return normalizeClientIp(request.headers.get('x-real-ip'));
}

export async function POST(request: NextRequest) {
  try {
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
    const limiter = createDistributedRateLimiter();
    const rateDecision = await limiter.checkRateLimit(clientIp);
    if (!rateDecision.allowed) {
      throw new AppError(
        'RATE_LIMITED',
        'Too many inquiry attempts. Please wait a few minutes before trying again.',
        429,
      );
    }

    if (
      await limiter.checkDuplicate(
        inquiry.email,
        inquiry.service,
        inquiry.description,
      )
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

    const emailProvider = createEmailProvider();
    const message = buildInquiryEmailMessage(inquiry);
    const delivery = await emailProvider.send(message);

    if (!delivery.delivered) {
      throw new AppError(
        'INTERNAL_ERROR',
        'Unable to confirm inquiry delivery. Please try again shortly.',
        502,
      );
    }

    logger.info('Project inquiry delivered', {
      service: inquiry.service,
      provider: delivery.provider,
    });

    return apiOk(
      {
        submitted: true,
        service: inquiry.service,
        receivedAt: new Date().toISOString(),
      },
      200,
    );
  } catch (error) {
    return apiError(error);
  }
}
