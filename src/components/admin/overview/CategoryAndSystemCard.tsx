import { CheckCircle2, FolderTree, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type {
  CategorySummary,
  DashboardOverviewData,
} from '@/lib/server/admin-dashboard';

function formatIstTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(d);
}

export function CategoryAndSystemCard({
  categorySummary,
  systemStatus,
}: {
  categorySummary: CategorySummary;
  systemStatus: DashboardOverviewData['systemStatus'];
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Category Summary */}
      <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold text-[var(--color-charcoal)]">
            Category Overview
          </CardTitle>
          <FolderTree className="h-4 w-4 text-[var(--color-slate)]" aria-hidden="true" />
        </CardHeader>
        <CardContent className="mt-4">
          {categorySummary.error ? (
            <p className="text-sm text-[var(--color-danger)]">
              Category summary is currently unavailable.
            </p>
          ) : (
            <dl className="grid grid-cols-3 gap-3">
              <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
                <dt className="text-xs text-[var(--color-slate)]">Total</dt>
                <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-charcoal)]">
                  {categorySummary.totalCategories}
                </dd>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
                <dt className="text-xs text-[var(--color-slate)]">Active</dt>
                <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-primary)]">
                  {categorySummary.activeCategories}
                </dd>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
                <dt className="text-xs text-[var(--color-slate)]">With resources</dt>
                <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-charcoal)]">
                  {categorySummary.categoriesWithResources}
                </dd>
              </div>
            </dl>
          )}
        </CardContent>
      </Card>

      {/* Account & System Status */}
      <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold text-[var(--color-charcoal)]">
            Account &amp; System Status
          </CardTitle>
          <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
        </CardHeader>
        <CardContent className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[var(--color-slate)]">Authentication</span>
            <Badge variant="success" className="gap-1">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Email verified
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--color-slate)]">Access level</span>
            <Badge variant="success" className="gap-1">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Owner authorized
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--color-slate)]">Resources module</span>
            <Badge variant={systemStatus.resourcesEnabled ? 'primary' : 'neutral'}>
              {systemStatus.resourcesEnabled ? 'Enabled' : 'Disabled'}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--color-slate)]">Affiliate linking</span>
            <Badge variant={systemStatus.affiliateLinksEnabled ? 'primary' : 'neutral'}>
              {systemStatus.affiliateLinksEnabled ? 'Enabled' : 'Disabled'}
            </Badge>
          </div>
          <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-2 text-xs text-[var(--color-muted)]">
            <span>Last dashboard refresh (IST)</span>
            <time dateTime={systemStatus.refreshedAt} className="font-mono">
              {formatIstTime(systemStatus.refreshedAt)}
            </time>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
