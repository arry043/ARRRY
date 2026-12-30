import 'server-only';
import { getServerEnv } from '@/lib/env';
import { logger } from '@/lib/logger';
import {
  formatFromHeader,
  getContactEmailConfig,
  sendViaResend,
} from '@/lib/server/email';
import { createPublicSupabaseClient } from '@/lib/supabase/public';

export interface OutboxProcessResult {
  processed: boolean;
  delivered: boolean;
  messageId?: string;
  error?: string;
}

export async function processOutboxItem(
  outboxId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<OutboxProcessResult> {
  const env = getServerEnv();
  const secret = env.CONTACT_RATE_LIMIT_SECRET;
  const emailCfg = getContactEmailConfig();
  const supabase = createPublicSupabaseClient();

  if (!secret || !supabase) {
    return {
      processed: false,
      delivered: false,
      error: 'Contact outbox processor is not configured.',
    };
  }

  const { data: claimedRows, error: claimErr } = await supabase.rpc(
    'claim_contact_outbox_item',
    {
      p_outbox_id: outboxId,
      p_server_secret: secret,
    },
  );

  if (claimErr || !Array.isArray(claimedRows) || claimedRows.length === 0) {
    return {
      processed: false,
      delivered: false,
      error: claimErr?.message ?? 'Outbox item already claimed or not eligible.',
    };
  }

  const item = claimedRows[0] as {
    id: string;
    query_id: string;
    message_id: string | null;
    email_type: string;
    idempotency_key: string;
    recipient_email: string;
    reply_to_email: string | null;
    subject: string;
    body_text: string;
    body_html: string;
    attempt_count: number;
  };

  if (!emailCfg) {
    await supabase.rpc('complete_contact_outbox_item', {
      p_outbox_id: item.id,
      p_success: false,
      p_provider_message_id: '',
      p_error_message: 'Resend email configuration missing.',
      p_server_secret: secret,
    });
    return {
      processed: true,
      delivered: false,
      error: 'Resend email configuration missing.',
    };
  }

  const fromHeader = formatFromHeader(emailCfg.fromName, emailCfg.fromEmail);
  const replyTo =
    item.email_type === 'owner_reply'
      ? emailCfg.replyToEmail
      : (item.reply_to_email ?? emailCfg.replyToEmail);

  const sendResult = await sendViaResend(
    {
      apiKey: emailCfg.apiKey,
      from: fromHeader,
      to: [item.recipient_email],
      replyTo,
      subject: item.subject,
      text: item.body_text,
      html: item.body_html,
      idempotencyKey: item.idempotency_key,
    },
    fetchImpl,
  );

  await supabase.rpc('complete_contact_outbox_item', {
    p_outbox_id: item.id,
    p_success: sendResult.ok,
    p_provider_message_id: sendResult.messageId ?? '',
    p_error_message: sendResult.error ?? '',
    p_server_secret: secret,
  });

  if (!sendResult.ok) {
    logger.warn('Contact outbox email delivery failed; scheduled for retry', {
      outboxId: item.id,
      emailType: item.email_type,
      attempt: item.attempt_count,
    });
  }

  return {
    processed: true,
    delivered: sendResult.ok,
    messageId: sendResult.messageId,
    error: sendResult.error,
  };
}

export async function processPendingOutbox(
  limit = 10,
  fetchImpl: typeof fetch = fetch,
): Promise<{ attempted: number; delivered: number }> {
  const env = getServerEnv();
  const secret = env.CONTACT_RATE_LIMIT_SECRET;
  const supabase = createPublicSupabaseClient();
  if (!secret || !supabase) {
    return { attempted: 0, delivered: 0 };
  }

  const { data: items, error } = await supabase.rpc(
    'get_pending_contact_outbox_items',
    {
      p_limit: limit,
      p_server_secret: secret,
    },
  );

  if (error || !Array.isArray(items) || items.length === 0) {
    return { attempted: 0, delivered: 0 };
  }

  let delivered = 0;
  for (const row of items as Array<{ id: string }>) {
    const res = await processOutboxItem(row.id, fetchImpl);
    if (res.delivered) delivered += 1;
  }

  return { attempted: items.length, delivered };
}
