import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { apiError, apiOk } from '@/lib/api-response';
import { getServerEnv } from '@/lib/env';
import { AppError, ConfigurationError, ValidationError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { createPublicSupabaseClient } from '@/lib/supabase/public';

const resendWebhookPayloadSchema = z.object({
  type: z.string().min(1),
  created_at: z.string().optional(),
  data: z
    .object({
      email_id: z.string().optional(),
      bounce: z.object({ message: z.string().optional() }).optional(),
      failed: z.object({ reason: z.string().optional() }).optional(),
    })
    .passthrough(),
});

function verifySvixSignature(
  rawBody: string,
  svixId: string | null,
  svixTimestamp: string | null,
  svixSignature: string | null,
  secret: string,
): boolean {
  if (!svixId || !svixTimestamp || !svixSignature) return false;

  const tsNum = Number(svixTimestamp);
  if (!Number.isFinite(tsNum)) return false;

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - tsNum) > 300) {
    return false;
  }

  const secretBytes = secret.startsWith('whsec_')
    ? Buffer.from(secret.slice('whsec_'.length), 'base64')
    : Buffer.from(secret, 'utf8');

  const signedContent = `${svixId}.${svixTimestamp}.${rawBody}`;
  const expectedSig = createHmac('sha256', secretBytes)
    .update(signedContent)
    .digest('base64');

  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  const candidates = svixSignature.split(/\s+/);
  for (const candidate of candidates) {
    const [, sigValue] = candidate.split(',', 2);
    if (!sigValue) continue;
    const candidateBuf = Buffer.from(sigValue, 'utf8');
    if (
      candidateBuf.length === expectedBuf.length &&
      timingSafeEqual(candidateBuf, expectedBuf)
    ) {
      return true;
    }
  }

  return false;
}

export async function POST(request: NextRequest) {
  try {
    const env = getServerEnv();
    const webhookSecret = env.RESEND_WEBHOOK_SECRET;
    const contactSecret = env.CONTACT_RATE_LIMIT_SECRET;
    const supabase = createPublicSupabaseClient();

    if (!webhookSecret || !contactSecret || !supabase) {
      throw new ConfigurationError('Resend webhook handling is not configured.');
    }

    const rawBody = await request.text();
    const svixId = request.headers.get('svix-id');
    const svixTimestamp = request.headers.get('svix-timestamp');
    const svixSignature = request.headers.get('svix-signature');

    if (
      !verifySvixSignature(
        rawBody,
        svixId,
        svixTimestamp,
        svixSignature,
        webhookSecret,
      )
    ) {
      throw new AppError('VALIDATION_ERROR', 'Invalid webhook signature.', 401);
    }

    let rawJson: unknown;
    try {
      rawJson = JSON.parse(rawBody);
    } catch {
      throw new ValidationError('Invalid JSON payload.');
    }

    const parsed = resendWebhookPayloadSchema.safeParse(rawJson);
    if (!parsed.success) {
      throw new ValidationError('Malformed webhook payload.');
    }

    const event = parsed.data;
    const failureReason =
      event.data.bounce?.message ?? event.data.failed?.reason ?? null;

    const { data, error } = await supabase.rpc('process_resend_webhook_event', {
      p_event_id: svixId!,
      p_event_type: event.type,
      p_provider_message_id: event.data.email_id ?? '',
      p_failure_reason: failureReason ?? '',
      p_event_timestamp: event.created_at ?? new Date().toISOString(),
      p_server_secret: contactSecret,
    });

    if (error) {
      logger.error('Failed to process Resend webhook event', {
        code: error.code,
        eventType: event.type,
      });
      throw new AppError('INTERNAL_ERROR', 'Webhook processing failed.', 500);
    }

    const row = Array.isArray(data) ? data[0] : null;
    return apiOk(
      {
        received: true,
        deduplicated: Boolean(row?.deduplicated),
        updated: Boolean(row?.updated_message),
      },
      200,
    );
  } catch (error) {
    return apiError(error);
  }
}
