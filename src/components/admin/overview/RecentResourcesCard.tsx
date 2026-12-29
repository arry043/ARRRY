import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DataTable, type DataTableColumn } from '@/components/admin/ui/DataTable';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import type { RecentResourceRow } from '@/lib/server/admin-dashboard';

function formatIstDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(d);
}

const columns: readonly DataTableColumn<RecentResourceRow>[] = [
  {
    key: 'resource',
    header: 'Resource',
    render: (row) => (
      <div className="flex min-w-0 items-center gap-3">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-white)] font-mono text-xs font-semibold text-[var(--color-primary)]">
          {row.title.slice(0, 2).toUpperCase()}
        </span>
        <div className="min-w-0">
          <div className="truncate font-medium text-[var(--color-charcoal)]">
            {row.title}
          </div>
          <div className="truncate font-mono text-xs text-[var(--color-muted)]">
            /{row.slug}
          </div>
        </div>
      </div>
    ),
  },
  {
    key: 'category',
    header: 'Category',
    render: (row) => (
      <span className="text-xs font-medium text-[var(--color-slate)]">
        {row.categoryName}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <StatusBadge status={row.status} />,
  },
  {
    key: 'updated',
    header: 'Last updated',
    align: 'right',
    render: (row) => (
      <time
        dateTime={row.updatedAt}
        title={formatIstDateTime(row.updatedAt)}
        className="whitespace-nowrap font-mono text-xs text-[var(--color-muted)]"
      >
        {formatIstDateTime(row.updatedAt)}
      </time>
    ),
  },
];

export function RecentResourcesCard({
  items,
  error,
}: {
  items: readonly RecentResourceRow[];
  error: boolean;
}) {
  return (
    <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold text-[var(--color-charcoal)]">
          Recent Resources
        </CardTitle>
        <span className="font-mono text-xs text-[var(--color-muted)]">
          Latest 5
        </span>
      </CardHeader>
      <CardContent className="mt-4">
        <DataTable
          columns={columns}
          rows={items}
          getRowKey={(r) => r.id}
          caption="Five most recently updated resources"
          error={error}
          emptyTitle="No resources yet"
          emptyDescription="Your recently added recommendations will appear here."
          errorTitle="Unable to load recent resources"
          errorDescription="Recent resource records could not be retrieved."
        />
      </CardContent>
    </Card>
  );
}
