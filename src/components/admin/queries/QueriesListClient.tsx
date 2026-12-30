'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Archive,
  Check,
  Inbox,
  Mail,
  MailOpen,
  Phone,
  Search,
  Star,
} from 'lucide-react';
import {
  QUERY_PRIORITIES,
  QUERY_PRIORITY_META,
  QUERY_STATUSES,
  QUERY_STATUS_META,
  type ContactQuerySummaryStats,
  type QueryPriority,
  type QueryStatus,
} from '@/lib/contact/query-types';
import { toSafeTelUri } from '@/lib/contact/phone';
import { contactServiceOptions } from '@/lib/contact/schema';
import {
  archiveQueryActionFallback,
} from './query-client-helpers';
import {
  toggleQueryReadAction,
  toggleQueryStarAction,
  updateQueryStatusAction,
} from '@/lib/server/admin-queries-actions';
import type { ContactQueryRow } from '@/lib/server/admin-queries';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DashboardMetric } from '@/components/admin/ui/DashboardMetric';
import { useToast } from '@/components/admin/ui/Toast';
import { cn } from '@/lib/utils';

function formatIstShort(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(new Date(iso));
}

export function QueriesListClient({
  items,
  total,
  page,
  pageSize,
  totalPages,
  summary,
  initialFilters,
}: {
  items: ContactQueryRow[];
  total: number;
  page: number;
  pageSize: 10 | 25 | 50;
  totalPages: number;
  summary: ContactQuerySummaryStats;
  initialFilters: {
    q: string;
    service: string;
    status: string;
    priority: string;
    unreadOnly: boolean;
    starredOnly: boolean;
    followup: string;
    sort: string;
  };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const toast = (title: string, variant: 'success' | 'error' | 'warning' | 'info' = 'info') =>
    pushToast({ title, variant });
  const [isPending, startTransition] = useTransition();
  const [searchInput, setSearchInput] = useState(initialFilters.q);

  const pushFilter = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === '' || v === 'false' || v === 'all') {
        params.delete(k);
      } else {
        params.set(k, v);
      }
    }
    if (!('page' in updates)) {
      params.delete('page');
    }
    startTransition(() => {
      router.push(`/admin/queries?${params.toString()}`);
    });
  };

  const handleToggleRead = async (row: ContactQueryRow) => {
    try {
      await toggleQueryReadAction(row.id, !row.is_read);
      toast(row.is_read ? 'Marked as unread' : 'Marked as read', 'success');
      router.refresh();
    } catch {
      toast('Could not update read state', 'error');
    }
  };

  const handleToggleStar = async (row: ContactQueryRow) => {
    try {
      await toggleQueryStarAction(row.id, !row.is_starred);
      router.refresh();
    } catch {
      toast('Could not update star', 'error');
    }
  };

  const handleArchive = async (row: ContactQueryRow) => {
    try {
      await updateQueryStatusAction(row.id, archiveQueryActionFallback(row.status));
      toast(
        row.status === 'archived' ? 'Inquiry restored' : 'Inquiry archived',
        'success',
      );
      router.refresh();
    } catch {
      toast('Could not update archive state', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <section aria-label="Query summary metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardMetric
          label="Total Queries"
          value={summary.totalQueries}
          supportingText={`${summary.inDiscussion} in discussion · ${summary.convertedProjects} won`}
          icon={<Inbox className="h-4 w-4" />}
        />
        <DashboardMetric
          label="New / Unread"
          value={summary.unreadQueries}
          supportingText={`${summary.newQueries} with status New`}
          icon={<Mail className="h-4 w-4 text-[var(--color-primary)]" />}
        />
        <DashboardMetric
          label="Awaiting Reply"
          value={summary.awaitingReply}
          supportingText="No owner response sent yet"
          icon={<MailOpen className="h-4 w-4" />}
        />
        <DashboardMetric
          label="Follow-ups Due"
          value={summary.followupsDue}
          supportingText={`${summary.closedQueries} closed / lost`}
          icon={<Check className="h-4 w-4" />}
        />
      </section>

      {/* Filters */}
      <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              pushFilter({ q: searchInput.trim() || null });
            }}
            className="flex flex-1 items-center gap-2"
          >
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search inquiries by name, email, phone, or reference ID"
                placeholder="Search name, email, phone, or ARQ-2026-..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white pl-9 pr-3 text-sm text-[var(--color-charcoal)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
              />
            </div>
            <Button type="submit" variant="secondary" size="sm" disabled={isPending}>
              Search
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by status"
              value={initialFilters.status}
              onChange={(e) => pushFilter({ status: e.target.value })}
              className="min-h-[38px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-2.5 text-xs text-[var(--color-charcoal)]"
            >
              <option value="all">All Active Statuses</option>
              {QUERY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {QUERY_STATUS_META[s].label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by priority"
              value={initialFilters.priority}
              onChange={(e) => pushFilter({ priority: e.target.value })}
              className="min-h-[38px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-2.5 text-xs text-[var(--color-charcoal)]"
            >
              <option value="all">All Priorities</option>
              {QUERY_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {QUERY_PRIORITY_META[p].label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by service"
              value={initialFilters.service}
              onChange={(e) => pushFilter({ service: e.target.value })}
              className="min-h-[38px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-2.5 text-xs text-[var(--color-charcoal)]"
            >
              <option value="all">All Services</option>
              {contactServiceOptions.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort order"
              value={initialFilters.sort}
              onChange={(e) => pushFilter({ sort: e.target.value })}
              className="min-h-[38px] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-2.5 text-xs text-[var(--color-charcoal)]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>

            <button
              type="button"
              onClick={() =>
                pushFilter({ unread: initialFilters.unreadOnly ? null : 'true' })
              }
              className={cn(
                'min-h-[38px] rounded-[var(--radius-md)] border px-3 text-xs font-medium cursor-pointer',
                initialFilters.unreadOnly
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                  : 'border-[var(--color-border)] bg-white text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]',
              )}
            >
              Unread only
            </button>

            <button
              type="button"
              onClick={() =>
                pushFilter({ starred: initialFilters.starredOnly ? null : 'true' })
              }
              className={cn(
                'min-h-[38px] rounded-[var(--radius-md)] border px-3 text-xs font-medium cursor-pointer',
                initialFilters.starredOnly
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                  : 'border-[var(--color-border)] bg-white text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]',
              )}
            >
              Starred
            </button>

            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                startTransition(() => router.push('/admin/queries'));
              }}
              className="min-h-[38px] rounded-[var(--radius-md)] px-2.5 text-xs font-medium text-[var(--color-slate)] hover:text-[var(--color-charcoal)] cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      </Card>

      {/* Results */}
      {items.length === 0 ? (
        <Card variant="standard" padding="lg" className="rounded-[var(--radius-lg)] bg-white text-center">
          <Inbox className="mx-auto h-8 w-8 text-[var(--color-muted)]" aria-hidden="true" />
          <h3 className="mt-3 text-sm font-semibold text-[var(--color-charcoal)]">
            No inquiries match your filters
          </h3>
          <p className="mt-1 text-xs text-[var(--color-slate)]">
            Try clearing your search or status filters, or wait for new project inquiries from arrry.in/contact.
          </p>
          <div className="mt-4">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearchInput('');
                router.push('/admin/queries');
              }}
            >
              Reset Filters
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-soft-white)] text-xs font-semibold uppercase tracking-wider text-[var(--color-slate)]">
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Budget</th>
                    <th className="px-4 py-3">Received</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {items.map((row) => {
                    const statusMeta =
                      QUERY_STATUS_META[row.status as QueryStatus] ??
                      QUERY_STATUS_META.new;
                    const priorityMeta =
                      QUERY_PRIORITY_META[row.priority as QueryPriority] ??
                      QUERY_PRIORITY_META.normal;
                    const telUri = toSafeTelUri(row.phone_e164);

                    return (
                      <tr
                        key={row.id}
                        className={cn(
                          'transition-colors hover:bg-[var(--color-soft-white)]/60',
                          !row.is_read && 'bg-[var(--color-primary-subtle)]/30',
                        )}
                      >
                        <td className="px-4 py-3.5 align-top">
                          <div className="flex items-center gap-2">
                            {!row.is_read && (
                              <span
                                className="h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]"
                                title="Unread inquiry"
                              />
                            )}
                            <Link
                              href={`/admin/queries/${row.id}`}
                              className="font-mono text-xs font-semibold text-[var(--color-primary)] hover:underline"
                            >
                              {row.reference_id}
                            </Link>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <div className={cn('text-sm text-[var(--color-charcoal)]', !row.is_read ? 'font-bold' : 'font-medium')}>
                            {row.full_name}
                          </div>
                          <div className="text-xs text-[var(--color-slate)]">{row.email}</div>
                          {row.phone_e164 && (
                            <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[var(--color-primary)]">
                              <Phone className="h-3 w-3" aria-hidden="true" />
                              <span>{row.phone_e164}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 align-top text-xs text-[var(--color-charcoal)]">
                          {row.service_name}
                        </td>
                        <td className="px-4 py-3.5 align-top text-xs text-[var(--color-slate)]">
                          {row.budget_range ?? 'Not Decided'}
                        </td>
                        <td className="px-4 py-3.5 align-top text-xs text-[var(--color-slate)] whitespace-nowrap">
                          {formatIstShort(row.created_at)}
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <Badge variant={statusMeta.badgeVariant}>
                            {statusMeta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <Badge variant={priorityMeta.badgeVariant}>
                            {priorityMeta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 align-top text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Link
                              href={`/admin/queries/${row.id}`}
                              className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]"
                            >
                              View
                            </Link>
                            <Link
                              href={`/admin/queries/${row.id}?compose=reply`}
                              className="rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-2.5 py-1 text-xs font-medium text-white hover:bg-[var(--color-primary-hover)]"
                            >
                              Reply
                            </Link>
                            {telUri && (
                              <a
                                href={telUri}
                                aria-label={`Call ${row.full_name}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white text-[var(--color-primary)] hover:bg-[var(--color-soft-white)]"
                              >
                                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => handleToggleStar(row)}
                              aria-label={row.is_starred ? 'Unstar inquiry' : 'Star inquiry'}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-slate)] hover:bg-[var(--color-soft-white)]"
                            >
                              <Star
                                className={cn(
                                  'h-3.5 w-3.5',
                                  row.is_starred && 'fill-amber-400 text-amber-500',
                                )}
                                aria-hidden="true"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleRead(row)}
                              aria-label={row.is_read ? 'Mark as unread' : 'Mark as read'}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-slate)] hover:bg-[var(--color-soft-white)]"
                            >
                              {row.is_read ? (
                                <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Mail className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleArchive(row)}
                              aria-label={row.status === 'archived' ? 'Restore inquiry' : 'Archive inquiry'}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-slate)] hover:bg-[var(--color-soft-white)]"
                            >
                              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {items.map((row) => {
              const statusMeta =
                QUERY_STATUS_META[row.status as QueryStatus] ??
                QUERY_STATUS_META.new;
              const priorityMeta =
                QUERY_PRIORITY_META[row.priority as QueryPriority] ??
                QUERY_PRIORITY_META.normal;
              const telUri = toSafeTelUri(row.phone_e164);

              return (
                <Card
                  key={row.id}
                  variant="standard"
                  padding="md"
                  className={cn(
                    'rounded-[var(--radius-lg)] bg-white',
                    !row.is_read && 'border-[var(--color-primary)]/40 bg-[var(--color-primary-subtle)]/25',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        {!row.is_read && (
                          <span className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />
                        )}
                        <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                          {row.reference_id}
                        </span>
                      </div>
                      <h3 className={cn('mt-1 text-sm text-[var(--color-charcoal)]', !row.is_read ? 'font-bold' : 'font-semibold')}>
                        {row.full_name}
                      </h3>
                      <p className="text-xs text-[var(--color-slate)]">{row.email}</p>
                    </div>
                    <Badge variant={statusMeta.badgeVariant}>{statusMeta.label}</Badge>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--color-slate)]">
                    <span className="font-medium text-[var(--color-charcoal)]">{row.service_name}</span>
                    <span>·</span>
                    <span>{row.budget_range ?? 'Budget undecided'}</span>
                    <span>·</span>
                    <Badge variant={priorityMeta.badgeVariant}>{priorityMeta.label}</Badge>
                  </div>

                  <div className="mt-3 text-[11px] text-[var(--color-muted)]">
                    {formatIstShort(row.created_at)}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/queries/${row.id}`}
                      className="inline-flex min-h-[36px] items-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-3 text-xs font-medium text-[var(--color-charcoal)]"
                    >
                      View
                    </Link>
                    <Link
                      href={`/admin/queries/${row.id}?compose=reply`}
                      className="inline-flex min-h-[36px] items-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-3 text-xs font-medium text-white"
                    >
                      Reply
                    </Link>
                    {telUri && (
                      <a
                        href={telUri}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-3 text-xs font-medium text-[var(--color-primary)]"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Call</span>
                      </a>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="flex items-center gap-2 text-xs text-[var(--color-slate)]">
              <span>
                Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}
              </span>
              <select
                aria-label="Items per page"
                value={pageSize}
                onChange={(e) => pushFilter({ pageSize: e.target.value, page: '1' })}
                className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-2 py-1 text-xs"
              >
                <option value="10">10 / page</option>
                <option value="25">25 / page</option>
                <option value="50">50 / page</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => pushFilter({ page: String(page - 1) })}
              >
                Previous
              </Button>
              <span className="font-mono text-xs text-[var(--color-slate)]">
                Page {page} of {totalPages}
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => pushFilter({ page: String(page + 1) })}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
