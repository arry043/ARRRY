import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatePanel } from '@/components/ui/StatePanel';
import type { PublicationDistribution } from '@/lib/server/admin-dashboard';

export function PublicationDistributionCard({
  distribution,
}: {
  distribution: PublicationDistribution;
}) {
  const segments = [
    {
      key: 'published',
      label: 'Published',
      count: distribution.published,
      color: 'bg-[var(--color-primary)]',
    },
    {
      key: 'scheduled',
      label: 'Scheduled',
      count: distribution.scheduled,
      color: 'bg-[var(--color-warning)]',
    },
    {
      key: 'draft',
      label: 'Draft',
      count: distribution.draft,
      color: 'bg-[var(--color-slate)]',
    },
    {
      key: 'archived',
      label: 'Archived',
      count: distribution.archived,
      color: 'bg-[var(--color-border-strong)]',
    },
  ] as const;

  return (
    <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-[var(--color-charcoal)]">
          Publication Distribution
        </CardTitle>
      </CardHeader>
      <CardContent className="mt-4">
        {distribution.error ? (
          <StatePanel
            variant="error"
            title="Distribution unavailable"
            description="Unable to load publication breakdown right now."
          />
        ) : distribution.total === 0 ? (
          <StatePanel
            variant="empty"
            title="Your resource library is empty"
            description="Published, scheduled and draft resources will appear here."
          />
        ) : (
          <div className="space-y-4">
            <div
              className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--color-soft-white)]"
              role="img"
              aria-label={`Publication distribution: ${distribution.published} published, ${distribution.scheduled} scheduled, ${distribution.draft} draft, ${distribution.archived} archived`}
            >
              {segments.map((seg) => {
                if (seg.count === 0) return null;
                const widthPct = (seg.count / distribution.total) * 100;
                return (
                  <div
                    key={seg.key}
                    style={{ width: `${widthPct}%` }}
                    className={`${seg.color} h-full transition-[width] duration-200`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {segments.map((seg) => (
                <div
                  key={seg.key}
                  className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-3 py-2"
                >
                  <span className="flex items-center gap-2 text-xs font-medium text-[var(--color-slate)]">
                    <span className={`h-2 w-2 rounded-full ${seg.color}`} aria-hidden="true" />
                    {seg.label}
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[var(--color-charcoal)]">
                    {seg.count}
                  </span>
                </div>
              ))}
            </div>

            {distribution.hiddenByCategory > 0 && (
              <p className="text-xs text-[var(--color-muted)]">
                {distribution.hiddenByCategory} additional active resource(s) are currently hidden because their category is inactive.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
