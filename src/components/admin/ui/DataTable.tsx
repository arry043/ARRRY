import type { ReactNode } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatePanel } from '@/components/ui/StatePanel';
import { cn } from '@/lib/utils';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  className?: string;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  getRowKey: (row: T) => string;
  caption?: string;
  loading?: boolean;
  error?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  errorTitle?: string;
  errorDescription?: string;
  skeletonRows?: number;
}

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  loading = false,
  error = false,
  emptyTitle = 'No records yet',
  emptyDescription = 'Records will appear here once created.',
  errorTitle = 'Unable to load records',
  errorDescription = 'Please refresh the page to try again.',
  skeletonRows = 5,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="space-y-2 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
        {Array.from({ length: skeletonRows }).map((_, idx) => (
          <Skeleton key={idx} className="h-11 w-full rounded-[var(--radius-sm)]" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <StatePanel
        variant="error"
        title={errorTitle}
        description={errorDescription}
      />
    );
  }

  if (rows.length === 0) {
    return (
      <StatePanel
        variant="empty"
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
      <table className="w-full border-collapse text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-[var(--color-border)] bg-[var(--color-soft-white)]">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-slate)]',
                  col.align === 'right' && 'text-right',
                  col.align === 'center' && 'text-center',
                  col.className,
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {rows.map((row) => (
            <tr
              key={getRowKey(row)}
              className="transition-colors hover:bg-[var(--color-soft-white)]/60"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    'px-4 py-3.5 align-middle text-[var(--color-charcoal)]',
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center',
                    col.className,
                  )}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
