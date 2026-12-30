import Link from 'next/link';
import { BarChart3, Boxes, CheckCircle2, FileEdit, Handshake } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { CategoryAndSystemCard } from '@/components/admin/overview/CategoryAndSystemCard';
import { ClientInquiriesOverviewCard } from '@/components/admin/overview/ClientInquiriesOverviewCard';
import { PublicationDistributionCard } from '@/components/admin/overview/PublicationDistributionCard';
import { RecentActivityCard } from '@/components/admin/overview/RecentActivityCard';
import { RecentResourcesCard } from '@/components/admin/overview/RecentResourcesCard';
import { DashboardMetric } from '@/components/admin/ui/DashboardMetric';
import { Badge } from '@/components/ui/Badge';
import { getDashboardOverview } from '@/lib/server/admin-dashboard';
import { getRecentQueriesForOverview } from '@/lib/server/admin-queries';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardOverviewPage() {
  const [overview, inquiriesOverview] = await Promise.all([
    getDashboardOverview(),
    getRecentQueriesForOverview(),
  ]);

  const todayIst = new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'full',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(overview.systemStatus.refreshedAt));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Overview"
        description="Manage your resources, recommendations and affiliate activity."
        meta={todayIst}
      />

      {/* 4 Primary Metric Cards */}
      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardMetric
          label="Total Resources"
          value={overview.metrics.totalResources.value}
          error={overview.metrics.totalResources.error}
          supportingText="Across your active library"
          icon={<Boxes className="h-4 w-4" />}
        />

        <DashboardMetric
          label="Published"
          value={overview.metrics.publishedResources.value}
          error={overview.metrics.publishedResources.error}
          supportingText="Eligible for public visibility"
          icon={<CheckCircle2 className="h-4 w-4 text-[var(--color-primary)]" />}
        />

        <DashboardMetric
          label="Drafts"
          value={overview.metrics.draftResources.value}
          error={overview.metrics.draftResources.error}
          supportingText="Awaiting publication"
          icon={<FileEdit className="h-4 w-4" />}
        />

        <DashboardMetric
          label="Active Affiliate Programs"
          value={overview.metrics.activeAffiliatePrograms.value}
          error={overview.metrics.activeAffiliatePrograms.error}
          supportingText="Commercial eligibility verified"
          icon={<Handshake className="h-4 w-4" />}
          secondaryBadge={
            !overview.systemStatus.affiliateLinksEnabled ? (
              <Badge variant="neutral" className="text-[10px]">
                Global links off
              </Badge>
            ) : undefined
          }
        />
      </section>

      {/* Client Inquiries Overview */}
      {!inquiriesOverview.error && (
        <ClientInquiriesOverviewCard
          summary={inquiriesOverview.summary}
          recent={inquiriesOverview.recent}
        />
      )}

      {/* Publication Distribution */}
      <PublicationDistributionCard distribution={overview.distribution} />

      {/* Recent Resources & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentResourcesCard
            items={overview.recentResources.items}
            error={overview.recentResources.error}
          />
        </div>
        <div>
          <RecentActivityCard
            items={overview.recentActivity.items}
            error={overview.recentActivity.error}
          />
        </div>
      </div>

      {/* Category & System Status */}
      <CategoryAndSystemCard
        categorySummary={overview.categorySummary}
        systemStatus={overview.systemStatus}
      />

      {/* V2 Collections, Offers & Earnings Summary */}
      <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
            Collections, Offers &amp; Verified Earnings
          </h2>
          <div className="flex items-center gap-3 text-xs font-medium text-[var(--color-primary)]">
            <Link href="/admin/collections" className="hover:underline">Collections</Link>
            <Link href="/admin/offers" className="hover:underline">Offers</Link>
            <Link href="/admin/earnings" className="hover:underline">Earnings</Link>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
            <dt className="text-xs text-[var(--color-slate)]">Published Collections</dt>
            <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-charcoal)]">
              {overview.v2Summary.publishedCollections}
            </dd>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
            <dt className="text-xs text-[var(--color-slate)]">Active Offers</dt>
            <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-charcoal)]">
              {overview.v2Summary.activeOffers}
            </dd>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
            <dt className="text-xs text-[var(--color-slate)]">Confirmed Earnings</dt>
            <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-primary)]">
              {overview.v2Summary.reportingCurrency} {overview.v2Summary.confirmedEarningsBase.toFixed(2)}
            </dd>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
            <dt className="text-xs text-[var(--color-slate)]">Outstanding Balance</dt>
            <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-charcoal)]">
              {overview.v2Summary.reportingCurrency} {overview.v2Summary.outstandingBalanceBase.toFixed(2)}
            </dd>
          </div>
        </dl>
      </Card>

      {/* 30-Day Analytics Summary */}
      <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
              30-Day Engagement Summary
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={overview.analyticsSummary.enabled ? 'primary' : 'neutral'}>
              {overview.analyticsSummary.enabled ? 'Analytics Enabled' : 'Analytics Disabled'}
            </Badge>
            <Link
              href="/admin/analytics"
              className="text-xs font-medium text-[var(--color-primary)] hover:underline"
            >
              View full analytics
            </Link>
          </div>
        </div>
        {!overview.analyticsSummary.error && (
          <dl className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
              <dt className="text-xs text-[var(--color-slate)]">Detail Views</dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-charcoal)]">
                {overview.analyticsSummary.detailViews30d}
              </dd>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
              <dt className="text-xs text-[var(--color-slate)]">Outbound Clicks</dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-charcoal)]">
                {overview.analyticsSummary.outboundClicks30d}
              </dd>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3">
              <dt className="text-xs text-[var(--color-slate)]">Affiliate Clicks</dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-primary)]">
                {overview.analyticsSummary.affiliateClicks30d}
              </dd>
            </div>
          </dl>
        )}
      </Card>
    </div>
  );
}
