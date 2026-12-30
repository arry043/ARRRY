'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import {
  CALL_OUTCOMES,
  QUERY_PRIORITIES,
  QUERY_STATUSES,
  type CallOutcome,
  type QueryPriority,
  type QueryStatus,
} from '@/lib/contact/query-types';
import type { Database } from '@/types/database.generated';
import { AppError, ValidationError } from '@/lib/errors';
import { requireAdminAction } from '@/lib/server/admin-auth';
import { processOutboxItem } from '@/lib/server/contact-outbox';
import { checkOwnerOutboundRateLimit } from '@/lib/server/contact-rate-limit';
import {
  buildCustomerReplyEmail,
  sanitizeReplyTextToHtml,
  stripHeaderInjection,
} from '@/lib/server/email';

const uuidSchema = z.string().uuid('Invalid identifier.');

const replySchema = z.object({
  queryId: z.string().uuid('Invalid query ID.'),
  subject: z
    .string()
    .trim()
    .min(1, 'Email subject is required.')
    .max(240, 'Subject must be 240 characters or fewer.'),
  bodyText: z
    .string()
    .trim()
    .min(1, 'Email message cannot be empty.')
    .max(20_000, 'Email message must be 20,000 characters or fewer.'),
  clientSendKey: z.string().trim().min(8).max(120),
});

function revalidateQueryPaths(queryId?: string) {
  revalidatePath('/admin');
  revalidatePath('/admin/queries');
  revalidatePath('/admin/queries/follow-ups');
  if (queryId) {
    revalidatePath(`/admin/queries/${queryId}`);
  }
}

export async function sendQueryReplyAction(input: {
  queryId: string;
  subject: string;
  bodyText: string;
  clientSendKey: string;
}) {
  const { supabase, user } = await requireAdminAction();

  const parsed = replySchema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? 'Invalid email reply input.',
    );
  }

  const { queryId, subject, bodyText, clientSendKey } = parsed.data;

  const rate = await checkOwnerOutboundRateLimit(user.id);
  if (!rate.allowed) {
    throw new AppError(
      'RATE_LIMITED',
      'Too many outbound emails sent in a short time. Please wait a moment.',
      429,
    );
  }

  const { data: query, error: queryErr } = await supabase
    .from('contact_queries')
    .select('id, reference_id, email, full_name, status, first_replied_at')
    .eq('id', queryId)
    .maybeSingle();

  if (queryErr || !query) {
    throw new AppError('NOT_FOUND', 'Inquiry not found.', 404);
  }

  const idempotencyKey = `owner-reply:${queryId}:${clientSendKey}`;

  // Check if this exact client send key already exists (prevent duplicate sends on double click)
  const { data: existingOutbox } = await supabase
    .from('contact_email_outbox')
    .select('id, delivery_status, message_id')
    .eq('idempotency_key', idempotencyKey)
    .maybeSingle();

  if (existingOutbox) {
    return {
      ok: true,
      outboxId: existingOutbox.id,
      deliveryStatus: existingOutbox.delivery_status,
      duplicate: true,
    };
  }

  const sanitizedBodyHtml = sanitizeReplyTextToHtml(bodyText);
  const compiled = buildCustomerReplyEmail({
    referenceId: query.reference_id,
    subject: stripHeaderInjection(subject),
    bodyText,
    sanitizedBodyHtml,
  });

  const nowIso = new Date().toISOString();

  const { data: msgRow, error: msgErr } = await supabase
    .from('contact_query_messages')
    .insert({
      query_id: queryId,
      direction: 'outbound',
      message_type: 'owner_reply',
      sender_name: 'ARRRY',
      sender_email: 'contact@arrry.in',
      recipient_email: query.email,
      subject: compiled.subject,
      body_text: bodyText,
      sanitized_body_html: sanitizedBodyHtml,
      provider: 'resend',
      delivery_status: 'queued',
      created_by: user.id,
    })
    .select('id')
    .single();

  if (msgErr || !msgRow) {
    throw new AppError('INTERNAL_ERROR', 'Failed to record outgoing message.', 500);
  }

  const { data: outboxRow, error: outboxErr } = await supabase
    .from('contact_email_outbox')
    .insert({
      query_id: queryId,
      message_id: msgRow.id,
      email_type: 'owner_reply',
      idempotency_key: idempotencyKey,
      recipient_email: query.email,
      reply_to_email: 'contact@arrry.in',
      subject: compiled.subject,
      body_text: compiled.text,
      body_html: compiled.html,
      delivery_status: 'queued',
      attempt_count: 0,
      next_attempt_at: nowIso,
    })
    .select('id')
    .single();

  if (outboxErr || !outboxRow) {
    throw new AppError('INTERNAL_ERROR', 'Failed to queue email for delivery.', 500);
  }

  await supabase.from('contact_query_activity').insert({
    query_id: queryId,
    actor_type: 'owner',
    actor_id: user.id,
    action: 'reply_queued',
    metadata: { message_id: msgRow.id, subject: compiled.subject },
  });

  // Process delivery immediately
  const delivery = await processOutboxItem(outboxRow.id);

  const nextStatus =
    query.status === 'new' || query.status === 'reviewing'
      ? 'replied'
      : query.status;

  if (delivery.delivered) {
    await supabase
      .from('contact_queries')
      .update({
        status: nextStatus,
        first_replied_at: query.first_replied_at ?? nowIso,
        last_replied_at: nowIso,
        last_activity_at: nowIso,
        is_read: true,
      })
      .eq('id', queryId);

    await supabase.from('contact_query_activity').insert({
      query_id: queryId,
      actor_type: 'owner',
      actor_id: user.id,
      action: 'reply_sent',
      metadata: {
        message_id: msgRow.id,
        provider_message_id: delivery.messageId ?? null,
      },
    });
  } else {
    await supabase
      .from('contact_queries')
      .update({ last_activity_at: nowIso })
      .eq('id', queryId);
  }

  revalidateQueryPaths(queryId);

  return {
    ok: delivery.delivered,
    outboxId: outboxRow.id,
    deliveryStatus: delivery.delivered ? 'sent' : 'failed',
    error: delivery.error,
    duplicate: false,
  };
}

export async function retryOutboxEmailAction(outboxId: string, queryId: string) {
  const { user } = await requireAdminAction();
  uuidSchema.parse(outboxId);
  uuidSchema.parse(queryId);

  const rate = await checkOwnerOutboundRateLimit(user.id);
  if (!rate.allowed) {
    throw new AppError('RATE_LIMITED', 'Rate limit reached. Try again shortly.', 429);
  }

  const res = await processOutboxItem(outboxId);
  revalidateQueryPaths(queryId);
  return res;
}

export async function updateQueryStatusAction(queryId: string, status: QueryStatus) {
  const { supabase, user } = await requireAdminAction();
  uuidSchema.parse(queryId);
  if (!QUERY_STATUSES.includes(status)) {
    throw new ValidationError('Invalid inquiry status.');
  }

  const nowIso = new Date().toISOString();
  const patch: Database['public']['Tables']['contact_queries']['Update'] = {
    status,
    last_activity_at: nowIso,
  };
  if (status === 'closed' || status === 'won' || status === 'lost') {
    patch.closed_at = nowIso;
  }
  if (status === 'archived') {
    patch.archived_at = nowIso;
  } else {
    patch.archived_at = null;
  }

  const { error } = await supabase
    .from('contact_queries')
    .update(patch)
    .eq('id', queryId);

  if (error) {
    throw new AppError('INTERNAL_ERROR', 'Failed to update status.', 500);
  }

  await supabase.from('contact_query_activity').insert({
    query_id: queryId,
    actor_type: 'owner',
    actor_id: user.id,
    action: status === 'archived' ? 'inquiry_archived' : status === 'spam' ? 'inquiry_marked_spam' : 'status_changed',
    metadata: { status },
  });

  revalidateQueryPaths(queryId);
  return { ok: true };
}

export async function updateQueryPriorityAction(queryId: string, priority: QueryPriority) {
  const { supabase, user } = await requireAdminAction();
  uuidSchema.parse(queryId);
  if (!QUERY_PRIORITIES.includes(priority)) {
    throw new ValidationError('Invalid priority.');
  }

  const nowIso = new Date().toISOString();
  const { error } = await supabase
    .from('contact_queries')
    .update({ priority, last_activity_at: nowIso })
    .eq('id', queryId);

  if (error) {
    throw new AppError('INTERNAL_ERROR', 'Failed to update priority.', 500);
  }

  await supabase.from('contact_query_activity').insert({
    query_id: queryId,
    actor_type: 'owner',
    actor_id: user.id,
    action: 'priority_changed',
    metadata: { priority },
  });

  revalidateQueryPaths(queryId);
  return { ok: true };
}

export async function toggleQueryReadAction(queryId: string, isRead: boolean) {
  const { supabase } = await requireAdminAction();
  uuidSchema.parse(queryId);

  const { error } = await supabase
    .from('contact_queries')
    .update({ is_read: isRead })
    .eq('id', queryId);

  if (error) {
    throw new AppError('INTERNAL_ERROR', 'Failed to update read status.', 500);
  }

  revalidateQueryPaths(queryId);
  return { ok: true };
}

export async function toggleQueryStarAction(queryId: string, isStarred: boolean) {
  const { supabase } = await requireAdminAction();
  uuidSchema.parse(queryId);

  const { error } = await supabase
    .from('contact_queries')
    .update({ is_starred: isStarred })
    .eq('id', queryId);

  if (error) {
    throw new AppError('INTERNAL_ERROR', 'Failed to update star status.', 500);
  }

  revalidateQueryPaths(queryId);
  return { ok: true };
}

export async function addQueryNoteAction(
  queryId: string,
  note: string,
  isPinned = false,
) {
  const { supabase, user } = await requireAdminAction();
  uuidSchema.parse(queryId);
  const trimmed = note.trim();
  if (!trimmed || trimmed.length > 5000) {
    throw new ValidationError('Note must be between 1 and 5000 characters.');
  }

  const { data, error } = await supabase
    .from('contact_query_notes')
    .insert({
      query_id: queryId,
      author_id: user.id,
      note: trimmed,
      is_pinned: isPinned,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new AppError('INTERNAL_ERROR', 'Failed to save private note.', 500);
  }

  await supabase.from('contact_query_activity').insert({
    query_id: queryId,
    actor_type: 'owner',
    actor_id: user.id,
    action: 'note_added',
    metadata: { note_id: data.id, pinned: isPinned },
  });

  revalidateQueryPaths(queryId);
  return { ok: true, note: data };
}

export async function togglePinNoteAction(
  noteId: string,
  queryId: string,
  isPinned: boolean,
) {
  const { supabase } = await requireAdminAction();
  uuidSchema.parse(noteId);
  uuidSchema.parse(queryId);

  const { error } = await supabase
    .from('contact_query_notes')
    .update({ is_pinned: isPinned })
    .eq('id', noteId)
    .eq('query_id', queryId);

  if (error) {
    throw new AppError('INTERNAL_ERROR', 'Failed to update note.', 500);
  }

  revalidateQueryPaths(queryId);
  return { ok: true };
}

export async function deleteQueryNoteAction(noteId: string, queryId: string) {
  const { supabase } = await requireAdminAction();
  uuidSchema.parse(noteId);
  uuidSchema.parse(queryId);

  const { error } = await supabase
    .from('contact_query_notes')
    .delete()
    .eq('id', noteId)
    .eq('query_id', queryId);

  if (error) {
    throw new AppError('INTERNAL_ERROR', 'Failed to delete note.', 500);
  }

  revalidateQueryPaths(queryId);
  return { ok: true };
}

export async function scheduleFollowupAction(input: {
  queryId: string;
  scheduledForIso: string;
  reminderType?: 'follow_up' | 'call_back' | 'proposal_check' | 'custom';
  note?: string;
}) {
  const { supabase, user } = await requireAdminAction();
  uuidSchema.parse(input.queryId);
  const ts = Date.parse(input.scheduledForIso);
  if (!Number.isFinite(ts)) {
    throw new ValidationError('Please provide a valid follow-up date and time.');
  }

  const iso = new Date(ts).toISOString();
  const { data, error } = await supabase
    .from('contact_query_followups')
    .insert({
      query_id: input.queryId,
      scheduled_for: iso,
      reminder_type: input.reminderType ?? 'follow_up',
      note: input.note?.trim() || null,
      status: 'pending',
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new AppError('INTERNAL_ERROR', 'Failed to schedule follow-up.', 500);
  }

  await supabase
    .from('contact_queries')
    .update({ follow_up_at: iso, last_activity_at: new Date().toISOString() })
    .eq('id', input.queryId);

  await supabase.from('contact_query_activity').insert({
    query_id: input.queryId,
    actor_type: 'owner',
    actor_id: user.id,
    action: 'followup_scheduled',
    metadata: { scheduled_for: iso, reminder_type: input.reminderType ?? 'follow_up' },
  });

  revalidateQueryPaths(input.queryId);
  return { ok: true, followup: data };
}

export async function completeFollowupAction(
  followupId: string,
  queryId: string,
) {
  const { supabase, user } = await requireAdminAction();
  uuidSchema.parse(followupId);
  uuidSchema.parse(queryId);

  const nowIso = new Date().toISOString();
  const { error } = await supabase
    .from('contact_query_followups')
    .update({ status: 'completed', completed_at: nowIso })
    .eq('id', followupId)
    .eq('query_id', queryId);

  if (error) {
    throw new AppError('INTERNAL_ERROR', 'Failed to complete follow-up.', 500);
  }

  // Sync next pending follow-up on the parent query
  const { data: nextPending } = await supabase
    .from('contact_query_followups')
    .select('scheduled_for')
    .eq('query_id', queryId)
    .eq('status', 'pending')
    .order('scheduled_for', { ascending: true })
    .limit(1)
    .maybeSingle();

  await supabase
    .from('contact_queries')
    .update({ follow_up_at: nextPending?.scheduled_for ?? null })
    .eq('id', queryId);

  await supabase.from('contact_query_activity').insert({
    query_id: queryId,
    actor_type: 'owner',
    actor_id: user.id,
    action: 'followup_completed',
    metadata: { followup_id: followupId },
  });

  revalidateQueryPaths(queryId);
  return { ok: true };
}

export async function cancelFollowupAction(
  followupId: string,
  queryId: string,
) {
  const { supabase } = await requireAdminAction();
  uuidSchema.parse(followupId);
  uuidSchema.parse(queryId);

  const { error } = await supabase
    .from('contact_query_followups')
    .update({ status: 'cancelled' })
    .eq('id', followupId)
    .eq('query_id', queryId);

  if (error) {
    throw new AppError('INTERNAL_ERROR', 'Failed to cancel follow-up.', 500);
  }

  const { data: nextPending } = await supabase
    .from('contact_query_followups')
    .select('scheduled_for')
    .eq('query_id', queryId)
    .eq('status', 'pending')
    .order('scheduled_for', { ascending: true })
    .limit(1)
    .maybeSingle();

  await supabase
    .from('contact_queries')
    .update({ follow_up_at: nextPending?.scheduled_for ?? null })
    .eq('id', queryId);

  revalidateQueryPaths(queryId);
  return { ok: true };
}

export async function recordCallInitiationAction(queryId: string) {
  const { supabase, user } = await requireAdminAction();
  uuidSchema.parse(queryId);

  await supabase.from('contact_query_activity').insert({
    query_id: queryId,
    actor_type: 'owner',
    actor_id: user.id,
    action: 'call_button_clicked',
    metadata: {},
  });

  revalidateQueryPaths(queryId);
  return { ok: true };
}

export async function recordCallOutcomeAction(input: {
  queryId: string;
  outcome: CallOutcome;
  note?: string;
}) {
  const { supabase, user } = await requireAdminAction();
  uuidSchema.parse(input.queryId);
  if (!CALL_OUTCOMES.includes(input.outcome)) {
    throw new ValidationError('Invalid call outcome.');
  }

  const nowIso = new Date().toISOString();
  await supabase.from('contact_query_activity').insert({
    query_id: input.queryId,
    actor_type: 'owner',
    actor_id: user.id,
    action: 'call_outcome_recorded',
    metadata: { outcome: input.outcome },
  });

  if (input.note && input.note.trim()) {
    await supabase.from('contact_query_notes').insert({
      query_id: input.queryId,
      author_id: user.id,
      note: `[Call: ${input.outcome}] ${input.note.trim()}`,
      is_pinned: false,
    });
  }

  await supabase
    .from('contact_queries')
    .update({ last_activity_at: nowIso })
    .eq('id', input.queryId);

  revalidateQueryPaths(input.queryId);
  return { ok: true };
}

export async function deleteQueryPermanentlyAction(
  queryId: string,
  confirmReferenceId: string,
) {
  const { supabase } = await requireAdminAction();
  uuidSchema.parse(queryId);

  const { data: query } = await supabase
    .from('contact_queries')
    .select('id, reference_id')
    .eq('id', queryId)
    .maybeSingle();

  if (!query || query.reference_id !== confirmReferenceId.trim()) {
    throw new ValidationError(
      'Confirmation reference ID does not match. Permanent deletion aborted.',
    );
  }

  const { error } = await supabase
    .from('contact_queries')
    .delete()
    .eq('id', queryId);

  if (error) {
    throw new AppError('INTERNAL_ERROR', 'Failed to delete inquiry.', 500);
  }

  revalidateQueryPaths();
  return { ok: true };
}
