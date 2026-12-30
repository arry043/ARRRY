'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  BarChart3,
  Check,
  Copy,
  Download,
  ExternalLink,
  MousePointerClick,
  RotateCcw,
} from 'lucide-react';
import {
  CAMPAIGN_PRESETS,
  buildCampaignUrl,
} from '@/lib/analytics/resources-analytics';
import type { AdminAnalyticsData } from '@/lib/server/admin-analytics';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { StatePanel } from '@/components/ui/StatePanel';
import { DashboardMetric } from '@/components/admin/ui/DashboardMetric';
import { DataTable, type DataTableColumn } from '@/components/admin/ui/DataTable';

export function AnalyticsDashboardClient({
  data,
  siteBaseUrl,
}: {
  data: AdminAnalyticsData;
  siteBaseUrl: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const preset = searchParams.get('preset') ?? '30d';
  const [customFrom, setCustomFrom] = useState(searchParams.get('from') ?? '');
  const [customTo, setCustomTo] = useState(searchParams.get('to') ?? '');

  // Series toggles
  const [showViews, setShowViews] = useState(true);
  const [showClicks, setShowClicks] = useState(true);
  const [showAffiliate, setShowAffiliate] = useState(true);

  // Campaign Builder
  const [targetType, setTargetType] = useState<'directory' | 'resource' | 'category'>('directory');
  const [targetSlug, setTargetSlug] = useState('');
  const [presetKey, setPresetKey] = useState<keyof typeof CAMPAIGN_PRESETS>('linkedin_post');
  const [utmSource, setUtmSource] = useState<string>(CAMPAIGN_PRESETS.linkedin_post.source);
  const [utmMedium, setUtmMedium] = useState<string>(CAMPAIGN_PRESETS.linkedin_post.medium);
  const [utmCampaign, setUtmCampaign] = useState('');
  const [utmContent, setUtmContent] = useState('');
  const [utmTerm, setUtmTerm] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  function updateFilters(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === 'all') next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.push(qs ? `/admin/analytics?${qs}` : '/admin/analytics');
  }

  const targetPath =
    targetType === 'resource' && targetSlug
      ? `/resources/${targetSlug}`
      : targetType === 'category' && targetSlug
        ? `/resources/category/${targetSlug}`
        : '/resources';

  const generatedUrl = buildCampaignUrl({
    baseUrl: siteBaseUrl,
    targetPath,
    source: utmSource,
    medium: utmMedium,
    campaign: utmCampaign,
    content: utmContent,
    term: utmTerm,
  });

  const exportQuery = searchParams.toString();
  const exportHref = exportQuery
    ? `/api/admin/analytics/export?${exportQuery}`
    : '/api/admin/analytics/export';

  const maxDaily = Math.max(
    1,
    ...data.dailySeries.map((d) => Math.max(d.views, d.clicks, d.affiliateClicks)),
  );

  const resourceColumns: readonly DataTableColumn<AdminAnalyticsData['topResources'][number]>[] = [
    {
      key: 'resource',
      header: 'Resource',
      render: (r) => (
        <div>
          <div className="font-medium text-[var(--color-charcoal)]">{r.title}</div>
          <div className="font-mono text-xs text-[var(--color-muted)]">/{r.slug}</div>
        </div>
      ),
    },
    {
      key: 'views',
      header: 'Detail Views',
      align: 'right',
      render: (r) => <span className="font-mono tabular-nums">{r.detailViews}</span>,
    },
    {
      key: 'clicks',
      header: 'Outbound Clicks',
      align: 'right',
      render: (r) => <span className="font-mono tabular-nums">{r.outboundClicks}</span>,
    },
    {
      key: 'aff',
      header: 'Affiliate Clicks',
      align: 'right',
      render: (r) => <span className="font-mono tabular-nums">{r.affiliateClicks}</span>,
    },
    {
      key: 'ctr',
      header: 'Detail CTR',
      align: 'right',
      render: (r) => (
        <span className="font-mono tabular-nums">
          {r.detailCtr === null ? '—' : `${r.detailCtr}%`}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {!data.analyticsEnabled && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-[var(--radius-lg)] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-4 text-sm text-[var(--color-warning)]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">First-party analytics collection is currently disabled.</p>
            <p className="text-xs">
              Public browsing remains unaffected. Set RESOURCE_ANALYTICS_ENABLED=true when ready to record view and click events.
            </p>
          </div>
        </div>
      )}

      {/* Top Filters & Export */}
      <div className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <Select
            aria-label="Date range preset"
            value={preset}
            onChange={(e) => updateFilters({ preset: e.target.value })}
            options={[
              { label: 'Today (IST)', value: 'today' },
              { label: 'Yesterday (IST)', value: 'yesterday' },
              { label: 'Last 7 days', value: '7d' },
              { label: 'Last 30 days', value: '30d' },
              { label: 'Last 90 days', value: '90d' },
              { label: 'Custom range', value: 'custom' },
            ]}
          />

          <Select
            aria-label="Filter by resource"
            value={searchParams.get('resource') ?? 'all'}
            onChange={(e) => updateFilters({ resource: e.target.value })}
            options={[
              { label: 'All resources', value: 'all' },
              ...data.filterOptions.resources.map((r) => ({ label: r.title, value: r.id })),
            ]}
          />

          <Select
            aria-label="Filter by category"
            value={searchParams.get('category') ?? 'all'}
            onChange={(e) => updateFilters({ category: e.target.value })}
            options={[
              { label: 'All categories', value: 'all' },
              ...data.filterOptions.categories.map((c) => ({ label: c.name, value: c.id })),
            ]}
          />

          <Select
            aria-label="Filter by source"
            value={searchParams.get('source') ?? 'all'}
            onChange={(e) => updateFilters({ source: e.target.value })}
            options={[
              { label: 'All sources', value: 'all' },
              ...data.filterOptions.sources.map((s) => ({ label: s, value: s })),
            ]}
          />

          <Select
            aria-label="Filter by campaign"
            value={searchParams.get('campaign') ?? 'all'}
            onChange={(e) => updateFilters({ campaign: e.target.value })}
            options={[
              { label: 'All campaigns', value: 'all' },
              ...data.filterOptions.campaigns.map((c) => ({ label: c, value: c })),
            ]}
          />

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => router.push('/admin/analytics')}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Reset
            </Button>
            <a
              href={exportHref}
              className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-3 text-sm font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CSV</span>
            </a>
          </div>
        </div>

        {preset === 'custom' && (
          <div className="flex flex-wrap items-end gap-3 border-t border-[var(--color-border)] pt-3">
            <FormField id="ana-from" label="From (IST)">
              <Input
                id="ana-from"
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
              />
            </FormField>
            <FormField id="ana-to" label="To (IST)">
              <Input
                id="ana-to"
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
              />
            </FormField>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() =>
                updateFilters({ preset: 'custom', from: customFrom, to: customTo })
              }
            >
              Apply range
            </Button>
          </div>
        )}
      </div>

      {/* Primary Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardMetric
          label="Qualified Detail Views"
          value={data.summary.detailViews}
          supportingText={`Previous period: ${data.previousPeriod.detailViews}`}
          icon={<BarChart3 className="h-4 w-4" />}
        />
        <DashboardMetric
          label="Outbound Clicks"
          value={data.summary.outboundClicks}
          supportingText={`Official: ${data.summary.officialClicks} · Prev: ${data.previousPeriod.outboundClicks}`}
          icon={<MousePointerClick className="h-4 w-4" />}
        />
        <DashboardMetric
          label="Affiliate Clicks"
          value={data.summary.affiliateClicks}
          supportingText={`Prev period: ${data.previousPeriod.affiliateClicks}`}
          icon={<ExternalLink className="h-4 w-4 text-[var(--color-primary)]" />}
        />
        <Card variant="standard" padding="md" className="flex flex-col justify-between rounded-[var(--radius-lg)] bg-white">
          <span className="text-[13px] font-medium text-[var(--color-slate)]">
            Detail Page CTR
          </span>
          <div className="mt-3 text-[28px] font-semibold tabular-nums text-[var(--color-charcoal)]">
            {data.summary.detailCtr === null ? '—' : `${data.summary.detailCtr}%`}
          </div>
          <span className="mt-2 truncate text-xs text-[var(--color-muted)]">
            {data.summary.topResourceTitle
              ? `Top: ${data.summary.topResourceTitle}`
              : 'Detail clicks / detail views'}
          </span>
        </Card>
      </div>

      {/* V2 Monetization & Engagement Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardMetric
          label="Confirmed Conversions"
          value={data.summary.confirmedConversions}
          supportingText={`Verified earnings: ${data.summary.reportingCurrency} ${data.summary.confirmedEarningsBase.toFixed(2)}`}
          icon={<Check className="h-4 w-4 text-[var(--color-primary)]" />}
        />
        <Card variant="standard" padding="md" className="flex flex-col justify-between rounded-[var(--radius-lg)] bg-white">
          <span className="text-[13px] font-medium text-[var(--color-slate)]">
            EPC (Earnings / Aff. Click)
          </span>
          <div className="mt-3 text-[24px] font-semibold tabular-nums text-[var(--color-charcoal)]">
            {data.summary.epc === null ? '—' : `${data.summary.reportingCurrency} ${data.summary.epc.toFixed(2)}`}
          </div>
          <span className="mt-2 text-xs text-[var(--color-muted)]">
            RPMV: {data.summary.rpmv === null ? '—' : `${data.summary.reportingCurrency} ${data.summary.rpmv.toFixed(2)}`}
          </span>
        </Card>
        <DashboardMetric
          label="Collection & Offer Views"
          value={data.engagement.collectionViews + data.engagement.offerViews}
          supportingText={`Collections: ${data.engagement.collectionViews} · Offers: ${data.engagement.offerViews}`}
          icon={<BarChart3 className="h-4 w-4" />}
        />
        <DashboardMetric
          label="Coupon Copies"
          value={data.engagement.couponCopies}
          supportingText={`Offer clicks: ${data.engagement.offerRedemptionClicks}`}
          icon={<Copy className="h-4 w-4" />}
        />
      </div>

      {data.programComparisons.length > 0 && (
        <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-[var(--color-charcoal)]">
              Programme Performance Comparison
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[var(--color-border)] text-sm">
                <thead className="bg-[var(--color-soft-white)] text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  <tr>
                    <th className="px-4 py-2.5">Programme</th>
                    <th className="px-4 py-2.5 text-right">Confirmed Conversions</th>
                    <th className="px-4 py-2.5 text-right">Confirmed ({data.summary.reportingCurrency})</th>
                    <th className="px-4 py-2.5 text-right">Pending ({data.summary.reportingCurrency})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {data.programComparisons.map((p) => (
                    <tr key={p.programId}>
                      <td className="px-4 py-2.5 font-medium text-[var(--color-charcoal)]">{p.programName}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">{p.confirmedConversions}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold text-[var(--color-primary)]">
                        {p.confirmedEarningsBase.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[var(--color-slate)]">
                        {p.pendingEarningsBase.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Daily Activity Chart */}
      <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-base font-semibold text-[var(--color-charcoal)]">
            Daily Activity (IST)
          </CardTitle>
          <div className="flex flex-wrap items-center gap-4">
            <Checkbox id="series-views" label="Views" checked={showViews} onChange={(e) => setShowViews(e.target.checked)} />
            <Checkbox id="series-clicks" label="Clicks" checked={showClicks} onChange={(e) => setShowClicks(e.target.checked)} />
            <Checkbox id="series-aff" label="Affiliate" checked={showAffiliate} onChange={(e) => setShowAffiliate(e.target.checked)} />
          </div>
        </CardHeader>
        <CardContent className="mt-4">
          {data.dailySeries.length === 0 ? (
            <StatePanel
              variant="empty"
              title="No analytics activity in this period"
              description="Views and outbound clicks will appear here once recorded."
            />
          ) : (
            <div className="space-y-2">
              {data.dailySeries.map((day) => (
                <div key={day.dateIst} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-3 font-mono text-[var(--color-muted)] sm:col-span-2">
                    {day.dateIst}
                  </span>
                  <div className="col-span-6 space-y-1 sm:col-span-8">
                    {showViews && (
                      <div
                        className="h-2 rounded-full bg-[var(--color-charcoal)]"
                        style={{ width: `${Math.max(2, (day.views / maxDaily) * 100)}%` }}
                        title={`Views: ${day.views}`}
                      />
                    )}
                    {showClicks && (
                      <div
                        className="h-2 rounded-full bg-[var(--color-primary)]"
                        style={{ width: `${Math.max(2, (day.clicks / maxDaily) * 100)}%` }}
                        title={`Outbound clicks: ${day.clicks}`}
                      />
                    )}
                    {showAffiliate && day.affiliateClicks > 0 && (
                      <div
                        className="h-2 rounded-full bg-[var(--color-warning)]"
                        style={{ width: `${Math.max(2, (day.affiliateClicks / maxDaily) * 100)}%` }}
                        title={`Affiliate clicks: ${day.affiliateClicks}`}
                      />
                    )}
                  </div>
                  <span className="col-span-3 text-right font-mono tabular-nums text-[var(--color-slate)] sm:col-span-2">
                    {day.views}v / {day.clicks}c
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Resources */}
      <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-[var(--color-charcoal)]">
            Top Resources
          </CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <DataTable
            columns={resourceColumns}
            rows={data.topResources}
            getRowKey={(r) => r.resourceId}
            caption="Top performing resources"
            emptyTitle="No resource events yet"
            emptyDescription="Resource views and outbound clicks will appear here."
          />
        </CardContent>
      </Card>

      {/* Sources, Campaigns, Placements */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-[var(--color-charcoal)]">
              Traffic Sources
            </CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            {data.sources.length === 0 ? (
              <p className="text-xs text-[var(--color-muted)]">No source data yet.</p>
            ) : (
              <ul className="divide-y divide-[var(--color-border)] text-xs">
                {data.sources.map((s) => (
                  <li key={s.source} className="flex items-center justify-between py-2">
                    <span className="font-medium text-[var(--color-charcoal)]">{s.source}</span>
                    <span className="font-mono tabular-nums text-[var(--color-slate)]">
                      {s.views}v · {s.clicks}c
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-[var(--color-charcoal)]">
              Campaign Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            {data.campaigns.length === 0 ? (
              <p className="text-xs text-[var(--color-muted)]">No UTM campaigns recorded yet.</p>
            ) : (
              <ul className="divide-y divide-[var(--color-border)] text-xs">
                {data.campaigns.map((c) => (
                  <li key={`${c.campaign}-${c.source}-${c.medium}`} className="flex items-center justify-between py-2">
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[var(--color-charcoal)]">{c.campaign}</div>
                      <div className="font-mono text-[11px] text-[var(--color-muted)]">
                        {c.source} / {c.medium}
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-[var(--color-slate)]">
                      {c.views}v · {c.clicks}c ({c.ctr === null ? '—' : `${c.ctr}%`})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card variant="standard" padding="md" className="rounded-[var(--radius-lg)] bg-white">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-[var(--color-charcoal)]">
              CTA Placements
            </CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            {data.placements.length === 0 ? (
              <p className="text-xs text-[var(--color-muted)]">No CTA clicks recorded yet.</p>
            ) : (
              <ul className="divide-y divide-[var(--color-border)] text-xs">
                {data.placements.map((p) => (
                  <li key={p.placement} className="flex items-center justify-between py-2">
                    <span className="font-mono text-[var(--color-charcoal)]">{p.placement}</span>
                    <span className="font-mono tabular-nums text-[var(--color-slate)]">
                      {p.clicks} clicks ({p.affiliateClicks} aff)
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Campaign URL Builder */}
      <Card variant="standard" padding="md" className="space-y-4 rounded-[var(--radius-lg)] bg-white">
        <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
          Campaign URL Builder
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField id="cb-target-type" label="Destination">
            <Select
              id="cb-target-type"
              value={targetType}
              onChange={(e) => {
                setTargetType(e.target.value as 'directory' | 'resource' | 'category');
                setTargetSlug('');
              }}
              options={[
                { label: 'Resources Directory (/resources)', value: 'directory' },
                { label: 'Resource Detail Page', value: 'resource' },
                { label: 'Category Page', value: 'category' },
              ]}
            />
          </FormField>

          {targetType === 'resource' && (
            <FormField id="cb-res-slug" label="Resource">
              <Select
                id="cb-res-slug"
                value={targetSlug}
                onChange={(e) => setTargetSlug(e.target.value)}
                options={[
                  { label: 'Select resource...', value: '' },
                  ...data.filterOptions.resources.map((r) => ({
                    label: r.title,
                    value: r.slug,
                  })),
                ]}
              />
            </FormField>
          )}

          {targetType === 'category' && (
            <FormField id="cb-cat-slug" label="Category">
              <Select
                id="cb-cat-slug"
                value={targetSlug}
                onChange={(e) => setTargetSlug(e.target.value)}
                options={[
                  { label: 'Select category...', value: '' },
                  ...data.filterOptions.categories.map((c) => ({
                    label: c.name,
                    value: c.slug,
                  })),
                ]}
              />
            </FormField>
          )}

          <FormField id="cb-preset" label="Channel Preset">
            <Select
              id="cb-preset"
              value={presetKey}
              onChange={(e) => {
                const k = e.target.value as keyof typeof CAMPAIGN_PRESETS;
                setPresetKey(k);
                setUtmSource(CAMPAIGN_PRESETS[k].source);
                setUtmMedium(CAMPAIGN_PRESETS[k].medium);
              }}
              options={Object.entries(CAMPAIGN_PRESETS).map(([k, v]) => ({
                label: v.label,
                value: k,
              }))}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
          <FormField id="cb-source" label="utm_source">
            <Input id="cb-source" value={utmSource} onChange={(e) => setUtmSource(e.target.value)} />
          </FormField>
          <FormField id="cb-medium" label="utm_medium">
            <Input id="cb-medium" value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} />
          </FormField>
          <FormField id="cb-campaign" label="utm_campaign">
            <Input id="cb-campaign" value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} placeholder="e.g. deploy_nextjs" />
          </FormField>
          <FormField id="cb-content" label="utm_content">
            <Input id="cb-content" value={utmContent} onChange={(e) => setUtmContent(e.target.value)} />
          </FormField>
          <FormField id="cb-term" label="utm_term">
            <Input id="cb-term" value={utmTerm} onChange={(e) => setUtmTerm(e.target.value)} />
          </FormField>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3.5">
          <code className="min-w-0 flex-1 break-all font-mono text-xs text-[var(--color-charcoal)]">
            {generatedUrl}
          </code>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setUtmCampaign('');
                setUtmContent('');
                setUtmTerm('');
              }}
            >
              Clear
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(generatedUrl);
                  setCopiedUrl(true);
                  setTimeout(() => setCopiedUrl(false), 2000);
                } catch {
                  // ignore
                }
              }}
              leftIcon={copiedUrl ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              {copiedUrl ? 'Copied' : 'Copy URL'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
