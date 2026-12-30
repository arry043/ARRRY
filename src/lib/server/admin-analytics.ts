import 'server-only';
import { calculateCtr } from '@/lib/analytics/resources-analytics';
import { requireAdmin } from '@/lib/server/admin-auth';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';

export interface AnalyticsFilterInput {
  preset?: string;
  from?: string;
  to?: string;
  resourceId?: string;
  categoryId?: string;
  source?: string;
  campaign?: string;
}

export interface DailySeriesPoint {
  dateIst: string;
  views: number;
  clicks: number;
  affiliateClicks: number;
}

export interface TopResourceMetric {
  resourceId: string;
  title: string;
  slug: string;
  detailViews: number;
  detailClicks: number;
  outboundClicks: number;
  affiliateClicks: number;
  detailCtr: number | null;
  lastActivityAt: string | null;
}

export interface SourceMetric {
  source: string;
  views: number;
  clicks: number;
  affiliateClicks: number;
}

export interface CampaignMetric {
  campaign: string;
  source: string;
  medium: string;
  views: number;
  clicks: number;
  affiliateClicks: number;
  ctr: number | null;
}

export interface PlacementMetric {
  placement: string;
  clicks: number;
  affiliateClicks: number;
}

export interface ProgramComparisonMetric {
  programId: string;
  programName: string;
  confirmedConversions: number;
  confirmedEarningsBase: number;
  pendingEarningsBase: number;
}

export interface AdminAnalyticsData {
  analyticsEnabled: boolean;
  rangeStartIso: string;
  rangeEndIso: string;
  summary: {
    detailViews: number;
    outboundClicks: number;
    affiliateClicks: number;
    officialClicks: number;
    detailCtr: number | null;
    topResourceTitle: string | null;
    confirmedConversions: number;
    confirmedEarningsBase: number;
    reportingCurrency: string;
    epc: number | null;
    rpmv: number | null;
  };
  previousPeriod: {
    detailViews: number;
    outboundClicks: number;
    affiliateClicks: number;
  };
  engagement: {
    collectionViews: number;
    offerViews: number;
    couponCopies: number;
    collectionResourceClicks: number;
    offerRedemptionClicks: number;
  };
  programComparisons: ProgramComparisonMetric[];
  dailySeries: DailySeriesPoint[];
  topResources: TopResourceMetric[];
  sources: SourceMetric[];
  campaigns: CampaignMetric[];
  placements: PlacementMetric[];
  filterOptions: {
    resources: Array<{ id: string; title: string; slug: string }>;
    categories: Array<{ id: string; name: string; slug: string }>;
    sources: string[];
    campaigns: string[];
  };
}

function toIstDateKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

function resolveUtcRangeFromIst(preset: string, fromStr?: string, toStr?: string) {
  const now = new Date();
  const istNowKey = toIstDateKey(now.toISOString());
  const [y, m, d] = istNowKey.split('-').map(Number);
  // Start of today in IST in UTC ms
  const todayStartUtcMs = Date.UTC(y, m - 1, d, 0, 0, 0) - 330 * 60_000;
  const dayMs = 86_400_000;

  if (preset === 'today') {
    return {
      startIso: new Date(todayStartUtcMs).toISOString(),
      endIso: new Date(todayStartUtcMs + dayMs).toISOString(),
    };
  }
  if (preset === 'yesterday') {
    return {
      startIso: new Date(todayStartUtcMs - dayMs).toISOString(),
      endIso: new Date(todayStartUtcMs).toISOString(),
    };
  }
  if (preset === '7d') {
    return {
      startIso: new Date(todayStartUtcMs - 6 * dayMs).toISOString(),
      endIso: new Date(todayStartUtcMs + dayMs).toISOString(),
    };
  }
  if (preset === '90d') {
    return {
      startIso: new Date(todayStartUtcMs - 89 * dayMs).toISOString(),
      endIso: new Date(todayStartUtcMs + dayMs).toISOString(),
    };
  }
  if (preset === 'custom' && fromStr && toStr) {
    const fm = fromStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const tm = toStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (fm && tm) {
      const sMs =
        Date.UTC(Number(fm[1]), Number(fm[2]) - 1, Number(fm[3])) - 330 * 60_000;
      const eMs =
        Date.UTC(Number(tm[1]), Number(tm[2]) - 1, Number(tm[3])) - 330 * 60_000 + dayMs;
      if (eMs > sMs) {
        return {
          startIso: new Date(sMs).toISOString(),
          endIso: new Date(eMs).toISOString(),
        };
      }
    }
  }

  // Default 30d
  return {
    startIso: new Date(todayStartUtcMs - 29 * dayMs).toISOString(),
    endIso: new Date(todayStartUtcMs + dayMs).toISOString(),
  };
}

function classifySource(source: string | null, referrerHost: string | null): string {
  const s = (source ?? '').trim().toLowerCase();
  const r = (referrerHost ?? '').trim().toLowerCase();
  if (s.includes('linkedin') || r.includes('linkedin.com') || r.includes('lnkd.in')) {
    return 'LinkedIn';
  }
  if (s.includes('youtube') || r.includes('youtube.com') || r.includes('youtu.be')) {
    return 'YouTube';
  }
  if (s.includes('facebook') || r.includes('facebook.com') || r.includes('fb.com')) {
    return 'Facebook';
  }
  if (s.includes('instagram') || r.includes('instagram.com')) {
    return 'Instagram';
  }
  if (s) return source!;
  if (r) return `Referral (${r})`;
  return 'Direct or Unknown';
}

export async function getAdminAnalyticsData(
  filters: AnalyticsFilterInput,
): Promise<AdminAnalyticsData> {
  const { supabase } = await requireAdmin();
  const features = getResourcesFeatureConfig();
  const { startIso, endIso } = resolveUtcRangeFromIst(
    filters.preset ?? '30d',
    filters.from,
    filters.to,
  );
  const rangeDurationMs = Math.max(86_400_000, new Date(endIso).getTime() - new Date(startIso).getTime());
  const prevStartIso = new Date(new Date(startIso).getTime() - rangeDurationMs).toISOString();
  const prevEndIso = startIso;

  const [
    resList,
    catList,
    viewsRes,
    clicksRes,
    prevViewsCountRes,
    prevClicksCountRes,
    prevAffClicksCountRes,
    engagementRes,
    txPeriodRes,
    settingsRes,
  ] = await Promise.all([
    supabase
      .from('resources')
      .select('id, title, slug, category_id')
      .order('title', { ascending: true }),
    supabase
      .from('resource_categories')
      .select('id, name, slug')
      .order('sort_order', { ascending: true }),
    supabase
      .from('resource_views')
      .select('resource_id, page_type, source, medium, campaign, referrer_host, occurred_at')
      .gte('occurred_at', startIso)
      .lt('occurred_at', endIso)
      .limit(10000),
    supabase
      .from('resource_clicks')
      .select('resource_id, link_type, cta_placement, utm_source, utm_medium, utm_campaign, referrer_host, is_affiliate, occurred_at')
      .gte('occurred_at', startIso)
      .lt('occurred_at', endIso)
      .limit(10000),
    supabase
      .from('resource_views')
      .select('id', { count: 'exact', head: true })
      .eq('page_type', 'detail')
      .gte('occurred_at', prevStartIso)
      .lt('occurred_at', prevEndIso),
    supabase
      .from('resource_clicks')
      .select('id', { count: 'exact', head: true })
      .gte('occurred_at', prevStartIso)
      .lt('occurred_at', prevEndIso),
    supabase
      .from('resource_clicks')
      .select('id', { count: 'exact', head: true })
      .eq('is_affiliate', true)
      .gte('occurred_at', prevStartIso)
      .lt('occurred_at', prevEndIso),
    supabase.rpc('get_v2_engagement_summary', {
      p_start: startIso,
      p_end: endIso,
    }),
    supabase
      .from('affiliate_transactions')
      .select('affiliate_program_id, base_currency_amount, status, affiliate_programs(name)')
      .gte('transaction_date', startIso)
      .lt('transaction_date', endIso),
    supabase
      .from('resource_settings')
      .select('default_reporting_currency')
      .eq('id', 1)
      .maybeSingle(),
  ]);

  const resources = resList.data ?? [];
  const categories = catList.data ?? [];
  const resById = new Map(resources.map((r) => [r.id, r]));

  const allowedResourceIds = new Set(
    resources
      .filter((r) => {
        if (filters.resourceId && filters.resourceId !== 'all' && r.id !== filters.resourceId) {
          return false;
        }
        if (
          filters.categoryId &&
          filters.categoryId !== 'all' &&
          r.category_id !== filters.categoryId
        ) {
          return false;
        }
        return true;
      })
      .map((r) => r.id),
  );

  const allSources = new Set<string>();
  const allCampaigns = new Set<string>();

  const views = (viewsRes.data ?? []).filter((v) => {
    if (v.source) allSources.add(v.source);
    if (v.campaign) allCampaigns.add(v.campaign);
    if (!allowedResourceIds.has(v.resource_id)) return false;
    if (filters.source && filters.source !== 'all' && v.source !== filters.source) return false;
    if (filters.campaign && filters.campaign !== 'all' && v.campaign !== filters.campaign) {
      return false;
    }
    return true;
  });

  const clicks = (clicksRes.data ?? []).filter((c) => {
    if (c.utm_source) allSources.add(c.utm_source);
    if (c.utm_campaign) allCampaigns.add(c.utm_campaign);
    if (!allowedResourceIds.has(c.resource_id)) return false;
    if (filters.source && filters.source !== 'all' && c.utm_source !== filters.source) {
      return false;
    }
    if (filters.campaign && filters.campaign !== 'all' && c.utm_campaign !== filters.campaign) {
      return false;
    }
    return true;
  });

  let totalDetailViews = 0;
  let totalDetailClicks = 0;
  let totalOutboundClicks = 0;
  let totalAffiliateClicks = 0;
  let totalOfficialClicks = 0;

  const dailyMap = new Map<string, DailySeriesPoint>();
  const resourceMap = new Map<string, TopResourceMetric>();
  const sourceMap = new Map<string, SourceMetric>();
  const campaignMap = new Map<string, CampaignMetric>();
  const placementMap = new Map<string, PlacementMetric>();

  const getDaily = (day: string) => {
    let row = dailyMap.get(day);
    if (!row) {
      row = { dateIst: day, views: 0, clicks: 0, affiliateClicks: 0 };
      dailyMap.set(day, row);
    }
    return row;
  };

  const getResMetric = (resourceId: string) => {
    let row = resourceMap.get(resourceId);
    if (!row) {
      const meta = resById.get(resourceId);
      row = {
        resourceId,
        title: meta?.title ?? 'Unknown Resource',
        slug: meta?.slug ?? '',
        detailViews: 0,
        detailClicks: 0,
        outboundClicks: 0,
        affiliateClicks: 0,
        detailCtr: null,
        lastActivityAt: null,
      };
      resourceMap.set(resourceId, row);
    }
    return row;
  };

  for (const v of views) {
    if (v.page_type === 'detail') {
      totalDetailViews += 1;
      const rm = getResMetric(v.resource_id);
      rm.detailViews += 1;
      if (!rm.lastActivityAt || v.occurred_at > rm.lastActivityAt) {
        rm.lastActivityAt = v.occurred_at;
      }
    }
    const day = toIstDateKey(v.occurred_at);
    getDaily(day).views += 1;

    const srcLabel = classifySource(v.source, v.referrer_host);
    const sm = sourceMap.get(srcLabel) ?? {
      source: srcLabel,
      views: 0,
      clicks: 0,
      affiliateClicks: 0,
    };
    sm.views += 1;
    sourceMap.set(srcLabel, sm);

    if (v.campaign) {
      const key = `${v.campaign}::${v.source ?? ''}::${v.medium ?? ''}`;
      const cm = campaignMap.get(key) ?? {
        campaign: v.campaign,
        source: v.source ?? '—',
        medium: v.medium ?? '—',
        views: 0,
        clicks: 0,
        affiliateClicks: 0,
        ctr: null,
      };
      cm.views += 1;
      campaignMap.set(key, cm);
    }
  }

  for (const c of clicks) {
    totalOutboundClicks += 1;
    if (c.is_affiliate) totalAffiliateClicks += 1;
    if (c.link_type === 'official_website') totalOfficialClicks += 1;

    const isDetailPlacement =
      c.cta_placement === 'resource_hero' ||
      c.cta_placement === 'resource_footer' ||
      c.cta_placement === 'resource_pricing';
    if (isDetailPlacement) totalDetailClicks += 1;

    const rm = getResMetric(c.resource_id);
    rm.outboundClicks += 1;
    if (isDetailPlacement) rm.detailClicks += 1;
    if (c.is_affiliate) rm.affiliateClicks += 1;
    if (!rm.lastActivityAt || c.occurred_at > rm.lastActivityAt) {
      rm.lastActivityAt = c.occurred_at;
    }

    const day = toIstDateKey(c.occurred_at);
    const dp = getDaily(day);
    dp.clicks += 1;
    if (c.is_affiliate) dp.affiliateClicks += 1;

    const srcLabel = classifySource(c.utm_source, c.referrer_host);
    const sm = sourceMap.get(srcLabel) ?? {
      source: srcLabel,
      views: 0,
      clicks: 0,
      affiliateClicks: 0,
    };
    sm.clicks += 1;
    if (c.is_affiliate) sm.affiliateClicks += 1;
    sourceMap.set(srcLabel, sm);

    if (c.utm_campaign) {
      const key = `${c.utm_campaign}::${c.utm_source ?? ''}::${c.utm_medium ?? ''}`;
      const cm = campaignMap.get(key) ?? {
        campaign: c.utm_campaign,
        source: c.utm_source ?? '—',
        medium: c.utm_medium ?? '—',
        views: 0,
        clicks: 0,
        affiliateClicks: 0,
        ctr: null,
      };
      cm.clicks += 1;
      if (c.is_affiliate) cm.affiliateClicks += 1;
      campaignMap.set(key, cm);
    }

    const pm = placementMap.get(c.cta_placement) ?? {
      placement: c.cta_placement,
      clicks: 0,
      affiliateClicks: 0,
    };
    pm.clicks += 1;
    if (c.is_affiliate) pm.affiliateClicks += 1;
    placementMap.set(c.cta_placement, pm);
  }

  const topResources = Array.from(resourceMap.values())
    .map((r) => ({
      ...r,
      detailCtr: calculateCtr(r.detailClicks, r.detailViews),
    }))
    .sort((a, b) => b.outboundClicks - a.outboundClicks || b.detailViews - a.detailViews);

  const campaigns = Array.from(campaignMap.values())
    .map((c) => ({
      ...c,
      ctr: calculateCtr(c.clicks, c.views),
    }))
    .sort((a, b) => b.clicks - a.clicks || b.views - a.views);

  let confirmedConversions = 0;
  let confirmedEarningsBase = 0;
  const progMap = new Map<string, ProgramComparisonMetric>();
  for (const tx of txPeriodRes.data ?? []) {
    const pid = tx.affiliate_program_id;
    const pname = (tx.affiliate_programs as { name?: string } | null)?.name ?? 'Unknown';
    const entry = progMap.get(pid) ?? {
      programId: pid,
      programName: pname,
      confirmedConversions: 0,
      confirmedEarningsBase: 0,
      pendingEarningsBase: 0,
    };
    const amt = Number(tx.base_currency_amount ?? 0);
    if (tx.status === 'confirmed' || tx.status === 'partially_settled' || tx.status === 'settled') {
      confirmedConversions += 1;
      confirmedEarningsBase = Number((confirmedEarningsBase + amt).toFixed(2));
      entry.confirmedConversions += 1;
      entry.confirmedEarningsBase = Number((entry.confirmedEarningsBase + amt).toFixed(2));
    } else if (tx.status === 'pending') {
      entry.pendingEarningsBase = Number((entry.pendingEarningsBase + amt).toFixed(2));
    }
    progMap.set(pid, entry);
  }

  const epc =
    totalAffiliateClicks > 0
      ? Number((confirmedEarningsBase / totalAffiliateClicks).toFixed(2))
      : null;
  const rpmv =
    totalDetailViews > 0
      ? Number(((confirmedEarningsBase / totalDetailViews) * 1000).toFixed(2))
      : null;

  const eng = (engagementRes.data ?? {}) as Partial<AdminAnalyticsData['engagement']>;

  return {
    analyticsEnabled: features.analyticsEnabled,
    rangeStartIso: startIso,
    rangeEndIso: endIso,
    summary: {
      detailViews: totalDetailViews,
      outboundClicks: totalOutboundClicks,
      affiliateClicks: totalAffiliateClicks,
      officialClicks: totalOfficialClicks,
      detailCtr: calculateCtr(totalDetailClicks, totalDetailViews),
      topResourceTitle: topResources[0]?.title ?? null,
      confirmedConversions,
      confirmedEarningsBase,
      reportingCurrency: settingsRes.data?.default_reporting_currency ?? 'INR',
      epc,
      rpmv,
    },
    previousPeriod: {
      detailViews: prevViewsCountRes.count ?? 0,
      outboundClicks: prevClicksCountRes.count ?? 0,
      affiliateClicks: prevAffClicksCountRes.count ?? 0,
    },
    engagement: {
      collectionViews: Number(eng.collectionViews ?? 0),
      offerViews: Number(eng.offerViews ?? 0),
      couponCopies: Number(eng.couponCopies ?? 0),
      collectionResourceClicks: Number(eng.collectionResourceClicks ?? 0),
      offerRedemptionClicks: Number(eng.offerRedemptionClicks ?? 0),
    },
    programComparisons: Array.from(progMap.values()).sort(
      (a, b) => b.confirmedEarningsBase - a.confirmedEarningsBase,
    ),
    dailySeries: Array.from(dailyMap.values()).sort((a, b) =>
      a.dateIst.localeCompare(b.dateIst),
    ),
    topResources,
    sources: Array.from(sourceMap.values()).sort((a, b) => b.clicks - a.clicks || b.views - a.views),
    campaigns,
    placements: Array.from(placementMap.values()).sort((a, b) => b.clicks - a.clicks),
    filterOptions: {
      resources: resources.map((r) => ({ id: r.id, title: r.title, slug: r.slug })),
      categories,
      sources: Array.from(allSources).sort(),
      campaigns: Array.from(allCampaigns).sort(),
    },
  };
}
