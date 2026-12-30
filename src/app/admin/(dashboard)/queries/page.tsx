import Link from 'next/link';
import { CalendarClock } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { QueriesListClient } from '@/components/admin/queries/QueriesListClient';
import { getQueriesList } from '@/lib/server/admin-queries';

export const dynamic = 'force-dynamic';

export default async function AdminQueriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (key: string) => {
    const val = sp[key];
    return Array.isArray(val) ? val[0] : val;
  };

  const pageNum = Math.max(1, Number(str('page') ?? '1') || 1);
  const rawSize = Number(str('pageSize') ?? '25');
  const pageSize = rawSize === 10 || rawSize === 50 ? rawSize : 25;

  const filters = {
    q: str('q') ?? '',
    service: str('service') ?? 'all',
    status: str('status') ?? 'all',
    priority: str('priority') ?? 'all',
    unreadOnly: str('unread') === 'true',
    starredOnly: str('starred') === 'true',
    followup: (str('followup') === 'overdue' || str('followup') === 'due'
      ? str('followup')
      : '') as 'due' | 'overdue' | '',
    sort: (str('sort') === 'oldest' ? 'oldest' : 'newest') as 'newest' | 'oldest',
    page: pageNum,
    pageSize: pageSize as 10 | 25 | 50,
  };

  const result = await getQueriesList(filters);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Queries"
        description="Manage project inquiries, conversations and client follow-ups."
        actions={
          <Link
            href="/admin/queries/follow-ups"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3.5 text-xs font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]"
          >
            <CalendarClock className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
            <span>Follow-ups</span>
          </Link>
        }
      />

      <QueriesListClient
        items={result.items}
        total={result.total}
        page={result.page}
        pageSize={result.pageSize}
        totalPages={result.totalPages}
        summary={result.summary}
        initialFilters={{
          q: filters.q,
          service: filters.service,
          status: filters.status,
          priority: filters.priority,
          unreadOnly: filters.unreadOnly,
          starredOnly: filters.starredOnly,
          followup: filters.followup,
          sort: filters.sort,
        }}
      />
    </div>
  );
}
