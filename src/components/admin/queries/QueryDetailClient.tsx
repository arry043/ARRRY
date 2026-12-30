'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Archive,
  ArrowLeft,
  CalendarClock,
  Check,
  Copy,
  Lock,
  Mail,
  Phone,
  Pin,
  RefreshCw,
  ShieldAlert,
  Star,
  Trash2,
} from 'lucide-react';
import {
  CALL_OUTCOMES,
  CALL_OUTCOME_LABELS,
  QUERY_PRIORITIES,
  QUERY_PRIORITY_META,
  QUERY_STATUSES,
  QUERY_STATUS_META,
  type CallOutcome,
  type QueryPriority,
  type QueryStatus,
} from '@/lib/contact/query-types';
import { toSafeTelUri } from '@/lib/contact/phone';
import {
  addQueryNoteAction,
  cancelFollowupAction,
  completeFollowupAction,
  deleteQueryNoteAction,
  deleteQueryPermanentlyAction,
  recordCallInitiationAction,
  recordCallOutcomeAction,
  retryOutboxEmailAction,
  scheduleFollowupAction,
  togglePinNoteAction,
  toggleQueryStarAction,
  updateQueryPriorityAction,
  updateQueryStatusAction,
} from '@/lib/server/admin-queries-actions';
import type {
  ContactEmailOutboxRow,
  ContactQueryActivityRow,
  ContactQueryFollowupRow,
  ContactQueryMessageRow,
  ContactQueryNoteRow,
  ContactQueryRow,
  ContactReplyTemplateRow,
} from '@/lib/server/admin-queries';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useToast } from '@/components/admin/ui/Toast';
import { QueryReplyComposer } from './QueryReplyComposer';
import { cn } from '@/lib/utils';

function formatIst(iso: string): string {
  return `${new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(new Date(iso))} IST`;
}

function getQuickFollowupIso(preset: 'later_today' | 'tomorrow' | 'in_3_days' | 'in_7_days'): string {
  const now = new Date();
  if (preset === 'later_today') {
    return new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString();
  }
  const days = preset === 'tomorrow' ? 1 : preset === 'in_3_days' ? 3 : 7;
  // Target 10:00 AM IST (04:30 UTC) on the target day
  const target = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  target.setUTCHours(4, 30, 0, 0);
  return target.toISOString();
}

export function QueryDetailClient({
  query,
  messages,
  notes,
  activity,
  followups,
  outbox,
  templates,
  composeDefaultOpen = false,
}: {
  query: ContactQueryRow;
  messages: ContactQueryMessageRow[];
  notes: ContactQueryNoteRow[];
  activity: ContactQueryActivityRow[];
  followups: ContactQueryFollowupRow[];
  outbox: ContactEmailOutboxRow[];
  templates: ContactReplyTemplateRow[];
  composeDefaultOpen?: boolean;
}) {
  const router = useRouter();
  const { pushToast } = useToast();
  const toast = (title: string, variant: 'success' | 'error' | 'warning' | 'info' = 'info') =>
    pushToast({ title, variant });

  const [noteInput, setNoteInput] = useState('');
  const [notePinned, setNotePinned] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  const [customFollowup, setCustomFollowup] = useState('');
  const [followupNote, setFollowupNote] = useState('');
  const [savingFollowup, setSavingFollowup] = useState(false);

  const [showCallOutcome, setShowCallOutcome] = useState(false);
  const [callOutcome, setCallOutcome] = useState<CallOutcome>('connected');
  const [callNote, setCallNote] = useState('');
  const [savingCall, setSavingCall] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmRef, setDeleteConfirmRef] = useState('');

  const telUri = toSafeTelUri(query.phone_e164);
  const statusMeta =
    QUERY_STATUS_META[query.status as QueryStatus] ?? QUERY_STATUS_META.new;
  const priorityMeta =
    QUERY_PRIORITY_META[query.priority as QueryPriority] ??
    QUERY_PRIORITY_META.normal;

  const failedOutbox = outbox.filter((o) => o.delivery_status === 'failed');

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast(`${label} copied`, 'success');
    } catch {
      toast(`Could not copy ${label.toLowerCase()}`, 'error');
    }
  };

  const handleStatusChange = async (nextStatus: QueryStatus) => {
    try {
      await updateQueryStatusAction(query.id, nextStatus);
      toast(`Status updated to ${QUERY_STATUS_META[nextStatus].label}`, 'success');
      router.refresh();
    } catch {
      toast('Failed to update status', 'error');
    }
  };

  const handlePriorityChange = async (nextPriority: QueryPriority) => {
    try {
      await updateQueryPriorityAction(query.id, nextPriority);
      toast(`Priority updated to ${QUERY_PRIORITY_META[nextPriority].label}`, 'success');
      router.refresh();
    } catch {
      toast('Failed to update priority', 'error');
    }
  };

  const handleAddNote = async () => {
    if (!noteInput.trim() || savingNote) return;
    setSavingNote(true);
    try {
      await addQueryNoteAction(query.id, noteInput, notePinned);
      setNoteInput('');
      setNotePinned(false);
      toast('Private note saved', 'success');
      router.refresh();
    } catch {
      toast('Failed to save note', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleScheduleFollowup = async (iso: string) => {
    if (savingFollowup) return;
    setSavingFollowup(true);
    try {
      await scheduleFollowupAction({
        queryId: query.id,
        scheduledForIso: iso,
        note: followupNote,
      });
      setFollowupNote('');
      setCustomFollowup('');
      toast('Follow-up scheduled', 'success');
      router.refresh();
    } catch {
      toast('Failed to schedule follow-up', 'error');
    } finally {
      setSavingFollowup(false);
    }
  };

  const handleCallClick = () => {
    setShowCallOutcome(true);
    recordCallInitiationAction(query.id).catch(() => {});
  };

  const handleSaveCallOutcome = async () => {
    if (savingCall) return;
    setSavingCall(true);
    try {
      await recordCallOutcomeAction({
        queryId: query.id,
        outcome: callOutcome,
        note: callNote,
      });
      setCallNote('');
      setShowCallOutcome(false);
      toast('Call outcome recorded', 'success');
      router.refresh();
    } catch {
      toast('Failed to record call outcome', 'error');
    } finally {
      setSavingCall(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Link
            href="/admin/queries"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-slate)] hover:text-[var(--color-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Queries</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-lg font-bold text-[var(--color-charcoal)]">
              {query.reference_id}
            </h1>
            <Badge variant={statusMeta.badgeVariant}>{statusMeta.label}</Badge>
            <Badge variant={priorityMeta.badgeVariant}>{priorityMeta.label}</Badge>
            <button
              type="button"
              onClick={async () => {
                await toggleQueryStarAction(query.id, !query.is_starred);
                router.refresh();
              }}
              aria-label={query.is_starred ? 'Unstar inquiry' : 'Star inquiry'}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] hover:bg-[var(--color-soft-white)]"
            >
              <Star
                className={cn(
                  'h-3.5 w-3.5',
                  query.is_starred ? 'fill-amber-400 text-amber-500' : 'text-[var(--color-slate)]',
                )}
                aria-hidden="true"
              />
            </button>
          </div>
          <p className="text-xs text-[var(--color-slate)]">
            Received {formatIst(query.created_at)} · {query.service_name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#reply-composer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reply by Email</span>
          </a>

          {telUri ? (
            <a
              href={telUri}
              onClick={handleCallClick}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-primary)] bg-white px-3.5 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-subtle)]"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Call Client</span>
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-3.5 text-xs text-[var(--color-muted)]"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>No Phone</span>
            </span>
          )}

          <select
            aria-label="Change inquiry status"
            value={query.status}
            onChange={(e) => handleStatusChange(e.target.value as QueryStatus)}
            className="min-h-[38px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-2.5 text-xs font-medium text-[var(--color-charcoal)]"
          >
            {QUERY_STATUSES.map((s) => (
              <option key={s} value={s}>
                Status: {QUERY_STATUS_META[s].label}
              </option>
            ))}
          </select>

          <select
            aria-label="Change inquiry priority"
            value={query.priority}
            onChange={(e) => handlePriorityChange(e.target.value as QueryPriority)}
            className="min-h-[38px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-2.5 text-xs font-medium text-[var(--color-charcoal)]"
          >
            {QUERY_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                Priority: {QUERY_PRIORITY_META[p].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Failed Email Delivery Alert */}
      {failedOutbox.length > 0 && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] p-4 text-sm text-[var(--color-danger)]"
        >
          <div>
            <strong>Email delivery failure:</strong>{' '}
            {failedOutbox[0]?.last_error ?? 'Provider delivery failed.'}
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={async () => {
              const res = await retryOutboxEmailAction(failedOutbox[0].id, query.id);
              toast(
                res.delivered ? 'Email retried and sent' : 'Retry failed',
                res.delivered ? 'success' : 'error',
              );
              router.refresh();
            }}
          >
            Retry Delivery
          </Button>
        </div>
      )}

      {/* Call Outcome Recorder */}
      {showCallOutcome && telUri && (
        <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] border-[var(--color-primary)]/30 bg-white">
          <h2 className="text-sm font-semibold text-[var(--color-charcoal)]">
            Record Call Outcome ({query.phone_e164})
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              aria-label="Call outcome"
              value={callOutcome}
              onChange={(e) => setCallOutcome(e.target.value as CallOutcome)}
              className="min-h-[38px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-2.5 text-xs"
            >
              {CALL_OUTCOMES.map((o) => (
                <option key={o} value={o}>
                  {CALL_OUTCOME_LABELS[o]}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Optional private call note..."
              value={callNote}
              onChange={(e) => setCallNote(e.target.value)}
              className="min-h-[38px] rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 text-xs sm:col-span-2"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowCallOutcome(false)}>
              Dismiss
            </Button>
            <Button type="button" variant="primary" size="sm" isLoading={savingCall} onClick={handleSaveCallOutcome}>
              Save Call Outcome
            </Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Project Details */}
          <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
            <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
              Project Details
            </h2>
            <div className="mt-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4 text-sm leading-relaxed text-[var(--color-charcoal)] whitespace-pre-wrap break-words select-text">
              {query.project_description}
            </div>
          </Card>

          {/* Conversation History */}
          <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
            <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
              Conversation ({messages.length})
            </h2>
            <div className="mt-4 space-y-4">
              {messages.map((msg) => {
                const isOutbound = msg.direction === 'outbound';
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      'rounded-[var(--radius-md)] border p-4',
                      isOutbound
                        ? 'border-[var(--color-primary)]/30 bg-[var(--color-primary-subtle)]/35'
                        : 'border-[var(--color-border)] bg-[var(--color-soft-white)]',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)]/70 pb-2 text-xs">
                      <div>
                        <span className="font-semibold text-[var(--color-charcoal)]">
                          {msg.sender_name}
                        </span>{' '}
                        <span className="font-mono text-[11px] text-[var(--color-slate)]">
                          &lt;{msg.sender_email}&gt;
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            msg.delivery_status === 'delivered' || msg.delivery_status === 'sent'
                              ? 'success'
                              : msg.delivery_status === 'failed' || msg.delivery_status === 'bounced'
                                ? 'danger'
                                : 'neutral'
                          }
                        >
                          {msg.delivery_status}
                        </Badge>
                        <span className="text-[11px] text-[var(--color-muted)]">
                          {formatIst(msg.created_at)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 text-xs font-medium text-[var(--color-slate)]">
                      Subject: {msg.subject}
                    </div>
                    <div className="mt-2 text-sm leading-relaxed text-[var(--color-charcoal)] whitespace-pre-wrap break-words">
                      {msg.body_text}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Integrated Email Reply Composer */}
          <QueryReplyComposer
            query={query}
            templates={templates}
            defaultOpen={composeDefaultOpen}
            onSent={() => router.refresh()}
          />
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6 lg:col-span-4">
          {/* Client Information */}
          <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
            <h2 className="text-sm font-semibold text-[var(--color-charcoal)]">
              Client Information
            </h2>
            <dl className="mt-3 space-y-3 text-xs">
              <div>
                <dt className="text-[var(--color-muted)]">Full Name</dt>
                <dd className="mt-0.5 font-semibold text-[var(--color-charcoal)]">{query.full_name}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Email Address</dt>
                <dd className="mt-0.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-[var(--color-charcoal)] break-all">{query.email}</span>
                  <button
                    type="button"
                    onClick={() => copyText(query.email, 'Email')}
                    aria-label="Copy email address"
                    className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded border border-[var(--color-border)] text-[var(--color-slate)] hover:text-[var(--color-charcoal)]"
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  </button>
                </dd>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Phone Number</dt>
                <dd className="mt-0.5 flex items-center justify-between gap-2">
                  {query.phone_e164 ? (
                    <>
                      <span className="font-mono text-[var(--color-charcoal)]">{query.phone_e164}</span>
                      <button
                        type="button"
                        onClick={() => copyText(query.phone_e164!, 'Phone number')}
                        aria-label="Copy phone number"
                        className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded border border-[var(--color-border)] text-[var(--color-slate)] hover:text-[var(--color-charcoal)]"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <span className="text-[var(--color-muted)]">Phone number not provided</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Service Required</dt>
                <dd className="mt-0.5 font-medium text-[var(--color-charcoal)]">{query.service_name}</dd>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <dt className="text-[var(--color-muted)]">Budget</dt>
                  <dd className="mt-0.5 text-[var(--color-charcoal)]">{query.budget_range ?? 'Not Decided'}</dd>
                </div>
                <div>
                  <dt className="text-[var(--color-muted)]">Timeline</dt>
                  <dd className="mt-0.5 text-[var(--color-charcoal)]">{query.expected_timeline ?? 'Flexible'}</dd>
                </div>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Source</dt>
                <dd className="mt-0.5 text-[var(--color-slate)]">
                  {query.source} ({query.source_page})
                  {query.utm_source ? ` · utm:${query.utm_source}` : ''}
                </dd>
              </div>
            </dl>
          </Card>

          {/* Follow-up Scheduling */}
          <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--color-charcoal)]">
                Follow-ups
              </h2>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {(
                [
                  ['later_today', 'Later Today'],
                  ['tomorrow', 'Tomorrow'],
                  ['in_3_days', 'In 3 Days'],
                  ['in_7_days', 'In 7 Days'],
                ] as const
              ).map(([preset, label]) => (
                <button
                  key={preset}
                  type="button"
                  disabled={savingFollowup}
                  onClick={() => handleScheduleFollowup(getQuickFollowupIso(preset))}
                  className="cursor-pointer rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-charcoal)] hover:border-[var(--color-primary)]"
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-3 space-y-2">
              <input
                type="datetime-local"
                aria-label="Custom follow-up date and time"
                value={customFollowup}
                onChange={(e) => setCustomFollowup(e.target.value)}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Reminder note (optional)"
                value={followupNote}
                onChange={(e) => setFollowupNote(e.target.value)}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] px-2.5 py-1.5 text-xs"
              />
              {customFollowup && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  isLoading={savingFollowup}
                  onClick={() => handleScheduleFollowup(new Date(customFollowup).toISOString())}
                >
                  Schedule Custom Follow-up
                </Button>
              )}
            </div>

            {followups.length > 0 && (
              <ul className="mt-4 space-y-2 border-t border-[var(--color-border)] pt-3">
                {followups.map((f) => (
                  <li
                    key={f.id}
                    className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[var(--color-charcoal)]">
                        {formatIst(f.scheduled_for)}
                      </span>
                      <Badge variant={f.status === 'completed' ? 'success' : f.status === 'cancelled' ? 'neutral' : 'warning'}>
                        {f.status}
                      </Badge>
                    </div>
                    {f.note && <p className="mt-1 text-[var(--color-slate)]">{f.note}</p>}
                    {f.status === 'pending' && (
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await completeFollowupAction(f.id, query.id);
                            toast('Follow-up completed', 'success');
                            router.refresh();
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[var(--color-primary)] hover:underline"
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>Complete</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await cancelFollowupAction(f.id, query.id);
                            toast('Follow-up cancelled', 'info');
                            router.refresh();
                          }}
                          className="cursor-pointer text-[11px] text-[var(--color-slate)] hover:underline"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Private Notes */}
          <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-[var(--color-charcoal)]">
                  Private Notes
                </h2>
              </div>
              <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
                Owner Only
              </span>
            </div>

            <div className="mt-3 space-y-2">
              <textarea
                rows={3}
                aria-label="Add private owner note"
                placeholder="Add an internal note (never visible to the client)..."
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] p-2.5 text-xs text-[var(--color-charcoal)]"
              />
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--color-slate)]">
                  <input
                    type="checkbox"
                    checked={notePinned}
                    onChange={(e) => setNotePinned(e.target.checked)}
                  />
                  <span>Pin note</span>
                </label>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  isLoading={savingNote}
                  onClick={handleAddNote}
                >
                  Add Note
                </Button>
              </div>
            </div>

            {notes.length > 0 && (
              <ul className="mt-4 space-y-2 border-t border-[var(--color-border)] pt-3">
                {notes.map((n) => (
                  <li
                    key={n.id}
                    className={cn(
                      'rounded-[var(--radius-sm)] border p-2.5 text-xs',
                      n.is_pinned
                        ? 'border-amber-300 bg-amber-50/50'
                        : 'border-[var(--color-border)] bg-[var(--color-soft-white)]',
                    )}
                  >
                    <p className="whitespace-pre-wrap text-[var(--color-charcoal)]">{n.note}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--color-muted)]">
                      <span>{formatIst(n.created_at)}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await togglePinNoteAction(n.id, query.id, !n.is_pinned);
                            router.refresh();
                          }}
                          className="cursor-pointer hover:text-[var(--color-charcoal)]"
                          aria-label={n.is_pinned ? 'Unpin note' : 'Pin note'}
                        >
                          <Pin className={cn('h-3 w-3', n.is_pinned && 'text-amber-600')} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteQueryNoteAction(n.id, query.id);
                            toast('Note deleted', 'info');
                            router.refresh();
                          }}
                          className="cursor-pointer hover:text-[var(--color-danger)]"
                          aria-label="Delete note"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Activity History */}
          <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
            <h2 className="text-sm font-semibold text-[var(--color-charcoal)]">
              Activity History
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs">
              {activity.map((act) => (
                <li key={act.id} className="flex items-start justify-between gap-2 border-b border-[var(--color-border)]/60 pb-2 last:border-0">
                  <span className="font-medium text-[var(--color-charcoal)]">
                    {act.action.replace(/_/g, ' ')}
                  </span>
                  <span className="shrink-0 text-[11px] text-[var(--color-muted)]">
                    {formatIst(act.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Danger / Archive Actions */}
          <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-slate)]">
              Manage Record
            </h2>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Archive className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() =>
                  handleStatusChange(query.status === 'archived' ? 'new' : 'archived')
                }
              >
                {query.status === 'archived' ? 'Restore Inquiry' : 'Archive'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => handleStatusChange('spam')}
              >
                Mark Spam
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Trash2 className="h-3.5 w-3.5 text-[var(--color-danger)]" aria-hidden="true" />}
                onClick={() => setShowDeleteConfirm((v) => !v)}
              >
                Delete
              </Button>
            </div>

            {showDeleteConfirm && (
              <div className="rounded-[var(--radius-sm)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] p-3 space-y-2 text-xs">
                <p className="text-[var(--color-danger)]">
                  Type <strong>{query.reference_id}</strong> to permanently delete this inquiry:
                </p>
                <input
                  type="text"
                  value={deleteConfirmRef}
                  onChange={(e) => setDeleteConfirmRef(e.target.value)}
                  placeholder={query.reference_id}
                  className="w-full rounded border border-[var(--color-danger-border)] bg-white px-2.5 py-1.5 font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={async () => {
                    try {
                      await deleteQueryPermanentlyAction(query.id, deleteConfirmRef);
                      toast('Inquiry permanently deleted', 'success');
                      router.push('/admin/queries');
                    } catch (err) {
                      toast(
                        err instanceof Error ? err.message : 'Delete failed',
                        'error',
                      );
                    }
                  }}
                >
                  Confirm Permanent Delete
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
