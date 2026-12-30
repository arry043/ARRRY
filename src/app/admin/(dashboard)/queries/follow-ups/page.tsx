import Link from 'next/link';
import { Inbox } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { FollowupsDashboardClient } from '@/components/admin/queries/FollowupsDashboardClient';
import { getFollowupsDashboard } from '@/lib/server/admin-queries';

export const dynamic = 'force-dynamic';

export default async function AdminFollowupsPage() {
  const data = await getFollowupsDashboard();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Follow-ups"
        description="Track overdue, today's, upcoming, and completed client follow-ups."
        actions={
          <Link
            href="/admin/queries"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3.5 text-xs font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]"
          >
            <Inbox className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
            <span>All Queries</span>
          </Link>
        }
      />

      <FollowupsDashboardClient
        overdue={data.overdue}
        dueToday={data.dueToday}
        upcoming={data.upcoming}
        completed={data.completed}
      />
    </div>
  );
}
