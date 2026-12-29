import { History } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatePanel } from '@/components/ui/StatePanel';
import type { RecentActivityItem } from '@/lib/server/admin-dashboard';

function formatIstShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  }).format(d);
}

export function RecentActivityCard({
  items,
  error,
}: {
  items: readonly RecentActivityItem[];
  error: boolean;
}) {
  return (
    <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold text-[var(--color-charcoal)]">
          Recent Activity
        </CardTitle>
        <span className="font-mono text-xs text-[var(--color-muted)]">
          Audit Log
        </span>
      </CardHeader>
      <CardContent className="mt-4">
        {error ? (
          <StatePanel
            variant="error"
            title="Activity unavailable"
            description="Recent administrative audit events could not be loaded."
          />
        ) : items.length === 0 ? (
          <StatePanel
            variant="empty"
            title="No recent activity"
            description="Administrative changes will appear here."
          />
        ) : (
          <ul className="divide-y divide-[var(--color-border)] rounded-[var(--radius-md)] border border-[var(--color-border)]">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <History
                    className="h-3.5 w-3.5 shrink-0 text-[var(--color-slate)]"
                    aria-hidden="true"
                  />
                  <span className="truncate font-medium text-[var(--color-charcoal)]">
                    {item.label}
                  </span>
                </div>
                <time
                  dateTime={item.createdAt}
                  className="shrink-0 font-mono text-xs text-[var(--color-muted)]"
                >
                  {formatIstShort(item.createdAt)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
