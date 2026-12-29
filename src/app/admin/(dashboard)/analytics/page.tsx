import { siteConfig } from '@/config/site';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { AnalyticsDashboardClient } from '@/components/admin/analytics/AnalyticsDashboardClient';
import { getAdminAnalyticsData } from '@/lib/server/admin-analytics';

export const dynamic = 'force-dynamic';

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === 'string' ? sp[k] : undefined);

  const data = await getAdminAnalyticsData({
    preset: str('preset') ?? '30d',
    from: str('from'),
    to: str('to'),
    resourceId: str('resource'),
    categoryId: str('category'),
    source: str('source'),
    campaign: str('campaign'),
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Analytics"
        description="First-party resource views, outbound clicks, campaign attribution, and CTR."
      />
      <AnalyticsDashboardClient data={data} siteBaseUrl={siteConfig.url} />
    </div>
  );
}
