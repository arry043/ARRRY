'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CalendarClock, Check, XCircle } from 'lucide-react';
import {
  cancelFollowupAction,
  completeFollowupAction,
} from '@/lib/server/admin-queries-actions';
import type {
  ContactQueryFollowupRow,
  ContactQueryRow,
} from '@/lib/server/admin-queries';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { useToast } from '@/components/admin/ui/Toast';

interface EnrichedFollowup {
  followup: ContactQueryFollowupRow;
  query: ContactQueryRow | null;
}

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

function FollowupSection({
  title,
  badgeVariant,
  items,
  emptyText,
}: {
  title: string;
  badgeVariant: 'danger' | 'warning' | 'primary' | 'success';
  items: EnrichedFollowup[];
  emptyText: string;
}) {
  const router = useRouter();
  const { pushToast } = useToast();
  const toast = (title: string, variant: 'success' | 'error' | 'warning' | 'info' = 'info') =>
    pushToast({ title, variant });

  return (
    <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[var(--color-charcoal)]">{title}</h2>
        </div>
        <Badge variant={badgeVariant}>{items.length}</Badge>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-xs text-[var(--color-muted)]">{emptyText}</p>
      ) : (
        <ul className="mt-3 divide-y divide-[var(--color-border)]">
          {items.map(({ followup, query }) => {
            if (!query) return null;
            return (
              <li key={followup.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/queries/${query.id}`}
                      className="font-mono text-xs font-semibold text-[var(--color-primary)] hover:underline"
                    >
                      {query.reference_id}
                    </Link>
                    <span className="text-sm font-semibold text-[var(--color-charcoal)]">
                      {query.full_name}
                    </span>
                    <span className="text-xs text-[var(--color-slate)]">
                      ({query.service_name})
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[var(--color-slate)]">
                    Scheduled: {formatIst(followup.scheduled_for)}
                    {followup.note ? ` · ${followup.note}` : ''}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/queries/${query.id}`}
                    className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]"
                  >
                    Open Inquiry
                  </Link>
                  {followup.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          await completeFollowupAction(followup.id, query.id);
                          toast('Follow-up completed', 'success');
                          router.refresh();
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-2.5 py-1 text-xs font-medium text-white hover:bg-[var(--color-primary-hover)]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Complete</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await cancelFollowupAction(followup.id, query.id);
                          toast('Follow-up cancelled', 'info');
                          router.refresh();
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-2.5 py-1 text-xs text-[var(--color-slate)] hover:text-[var(--color-danger)]"
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cancel</span>
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

export function FollowupsDashboardClient({
  overdue,
  dueToday,
  upcoming,
  completed,
}: {
  overdue: EnrichedFollowup[];
  dueToday: EnrichedFollowup[];
  upcoming: EnrichedFollowup[];
  completed: EnrichedFollowup[];
}) {
  return (
    <div className="space-y-6">
      <FollowupSection
        title="Overdue"
        badgeVariant="danger"
        items={overdue}
        emptyText="No overdue follow-ups."
      />
      <FollowupSection
        title="Due Today"
        badgeVariant="warning"
        items={dueToday}
        emptyText="No follow-ups due today."
      />
      <FollowupSection
        title="Upcoming"
        badgeVariant="primary"
        items={upcoming}
        emptyText="No upcoming follow-ups scheduled."
      />
      <FollowupSection
        title="Completed"
        badgeVariant="success"
        items={completed}
        emptyText="No completed follow-ups yet."
      />
    </div>
  );
}
