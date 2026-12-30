import Link from 'next/link';
import { CalendarClock, Inbox, Mail } from 'lucide-react';
import {
  QUERY_STATUS_META,
  type ContactQuerySummaryStats,
  type QueryStatus,
} from '@/lib/contact/query-types';
import type { ContactQueryRow } from '@/lib/server/admin-queries';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

function formatIstShort(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(new Date(iso));
}

export function ClientInquiriesOverviewCard({
  summary,
  recent,
}: {
  summary: ContactQuerySummaryStats;
  recent: ContactQueryRow[];
}) {
  const conversionRate =
    summary.eligibleCount > 0
      ? ((summary.convertedProjects / summary.eligibleCount) * 100).toFixed(1)
      : '0.0';

  return (
    <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Inbox className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
            Client Inquiries
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <Link
            href="/admin/queries"
            className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 py-1 text-[var(--color-charcoal)] hover:border-[var(--color-primary)]"
          >
            Open Queries
          </Link>
          <Link
            href="/admin/queries/follow-ups"
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 py-1 text-[var(--color-charcoal)] hover:border-[var(--color-primary)]"
          >
            <CalendarClock className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            <span>View Follow-ups</span>
          </Link>
          <Link
            href="/admin/queries?unread=true"
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--color-primary-subtle)] px-2.5 py-1 text-[var(--color-primary)] hover:bg-[var(--color-primary-light)]"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Review Unread</span>
          </Link>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
          <dt className="text-xs text-[var(--color-slate)]">New</dt>
          <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-charcoal)]">
            {summary.newQueries}
          </dd>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
          <dt className="text-xs text-[var(--color-slate)]">Unread</dt>
          <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-primary)]">
            {summary.unreadQueries}
          </dd>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
          <dt className="text-xs text-[var(--color-slate)]">Awaiting Reply</dt>
          <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-charcoal)]">
            {summary.awaitingReply}
          </dd>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
          <dt className="text-xs text-[var(--color-slate)]">Follow-ups Due</dt>
          <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-charcoal)]">
            {summary.followupsDue}
          </dd>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
          <dt className="text-xs text-[var(--color-slate)]">Converted Projects</dt>
          <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-primary)]">
            {summary.convertedProjects}
          </dd>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
          <dt className="text-xs text-[var(--color-slate)]">Conversion Rate</dt>
          <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-charcoal)]">
            {conversionRate}%
          </dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-[var(--color-border)] pt-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-slate)]">
            Recent Queries
          </h3>
          <Link
            href="/admin/queries"
            className="text-xs font-medium text-[var(--color-primary)] hover:underline"
          >
            View All Queries
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="mt-3 text-xs text-[var(--color-muted)]">
            No project inquiries yet.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-[var(--color-border)]">
            {recent.map((q) => {
              const statusMeta =
                QUERY_STATUS_META[q.status as QueryStatus] ?? QUERY_STATUS_META.new;
              return (
                <li
                  key={q.id}
                  className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!q.is_read && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]" />
                      )}
                      <Link
                        href={`/admin/queries/${q.id}`}
                        className="truncate text-sm font-semibold text-[var(--color-charcoal)] hover:text-[var(--color-primary)]"
                      >
                        {q.full_name}
                      </Link>
                      <span className="font-mono text-[11px] text-[var(--color-muted)]">
                        {q.reference_id}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--color-slate)]">
                      {q.service_name} · {formatIstShort(q.created_at)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={statusMeta.badgeVariant}>{statusMeta.label}</Badge>
                    <Link
                      href={`/admin/queries/${q.id}?compose=reply`}
                      className="rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-2.5 py-1 text-xs font-medium text-white hover:bg-[var(--color-primary-hover)]"
                    >
                      Quick Reply
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Card>
  );
}
