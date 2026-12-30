import 'server-only';
import { cache } from 'react';
import { requireAdmin } from '@/lib/server/admin-auth';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';
import { logger } from '@/lib/logger';

export interface MetricValue {
  value: number | null;
  error: boolean;
}

export interface PublicationDistribution {
  published: number;
  draft: number;
  scheduled: number;
  archived: number;
  hiddenByCategory: number;
  total: number;
  error: boolean;
}

export interface RecentResourceRow {
  id: string;
  title: string;
  slug: string;
  status: 'draft' | 'scheduled' | 'published' | 'archived';
  updatedAt: string;
  categoryName: string;
  logoPath: string | null;
}

export interface RecentActivityItem {
  id: string;
  action: string;
  label: string;
  entityType: string;
  createdAt: string;
}

export interface CategorySummary {
  totalCategories: number;
  activeCategories: number;
  categoriesWithResources: number;
  error: boolean;
}

export interface DashboardAnalyticsSummary {
  enabled: boolean;
  detailViews30d: number;
  outboundClicks30d: number;
  affiliateClicks30d: number;
  error: boolean;
}

export interface DashboardOverviewData {
  owner: {
    id: string;
    email: string | null;
    initials: string;
  };
  metrics: {
    totalResources: MetricValue;
    publishedResources: MetricValue;
    draftResources: MetricValue;
    activeAffiliatePrograms: MetricValue;
  };
  distribution: PublicationDistribution;
  recentResources: {
    items: RecentResourceRow[];
    error: boolean;
  };
  recentActivity: {
    items: RecentActivityItem[];
    error: boolean;
  };
  categorySummary: CategorySummary;
  analyticsSummary: DashboardAnalyticsSummary;
  v2Summary: {
    publishedCollections: number;
    activeOffers: number;
    confirmedEarningsBase: number;
    outstandingBalanceBase: number;
    reportingCurrency: string;
  };
  systemStatus: {
    ownerVerified: boolean;
    mfaVerified: boolean;
    resourcesEnabled: boolean;
    affiliateLinksEnabled: boolean;
    analyticsEnabled: boolean;
    refreshedAt: string;
  };
}

const ACTION_LABELS: Record<string, string> = {
  'resource.insert': 'Resource created',
  'resource.update': 'Resource updated',
  'resource.delete': 'Resource removed',
  'category.insert': 'Category created',
  'category.update': 'Category updated',
  'category.delete': 'Category removed',
  'affiliate_program.insert': 'Affiliate programme created',
  'affiliate_program.update': 'Affiliate programme updated',
  'affiliate_program.delete': 'Affiliate programme removed',
  'resource_link.insert': 'Resource link added',
  'resource_link.update': 'Resource link updated',
  'resource_link.delete': 'Resource link removed',
};

export function formatAdminActionLabel(action: string, entityType: string): string {
  const mapped = ACTION_LABELS[action];
  if (mapped) return mapped;
  const cleanEntity = entityType.replace(/_/g, ' ');
  return `${cleanEntity.charAt(0).toUpperCase()}${cleanEntity.slice(1)} updated`;
}

export function deriveOwnerInitials(email: string | null | undefined): string {
  if (!email) return 'AR';
  const local = email.split('@')[0] ?? 'AR';
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return local.slice(0, 2).toUpperCase();
}

export const getDashboardOverview = cache(async (): Promise<DashboardOverviewData> => {
  const { supabase, user } = await requireAdmin();
  const features = getResourcesFeatureConfig();
  const nowIso = new Date().toISOString();
  const thirtyDaysAgoIso = new Date(Date.now() - 30 * 86_400_000).toISOString();

  const [
    totalResResult,
    publishedResResult,
    draftResResult,
    futureSchedResult,
    archivedResResult,
    activeProgResult,
    recentResResult,
    recentAuditResult,
    categoriesResult,
    resourceCatIdsResult,
    views30dResult,
    clicks30dResult,
    affClicks30dResult,
    pubCollectionsResult,
    activeOffersResult,
    earningsSummaryResult,
  ] = await Promise.allSettled([
    supabase
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .neq('status', 'archived')
      .is('archived_at', null),
    supabase
      .from('public_resources')
      .select('id', { count: 'exact', head: true }),
    supabase
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'draft'),
    supabase
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'scheduled')
      .is('archived_at', null)
      .gt('published_at', nowIso),
    supabase
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .or('status.eq.archived,archived_at.not.is.null'),
    supabase
      .from('affiliate_programs')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'active')
      .eq('approval_confirmed', true)
      .eq('commission_enabled', true)
      .or(`activated_at.is.null,activated_at.lte.${nowIso}`)
      .or(`expires_at.is.null,expires_at.gt.${nowIso}`),
    supabase
      .from('resources')
      .select('id, title, slug, status, updated_at, logo_path, resource_categories(name)')
      .order('updated_at', { ascending: false })
      .limit(5),
    supabase
      .from('admin_audit_logs')
      .select('id, action, entity_type, created_at')
      .order('created_at', { ascending: false })
      .limit(8),
    supabase
      .from('resource_categories')
      .select('id, is_active'),
    supabase
      .from('resources')
      .select('category_id')
      .neq('status', 'archived')
      .is('archived_at', null),
    supabase
      .from('resource_views')
      .select('id', { count: 'exact', head: true })
      .eq('page_type', 'detail')
      .gte('occurred_at', thirtyDaysAgoIso),
    supabase
      .from('resource_clicks')
      .select('id', { count: 'exact', head: true })
      .gte('occurred_at', thirtyDaysAgoIso),
    supabase
      .from('resource_clicks')
      .select('id', { count: 'exact', head: true })
      .eq('is_affiliate', true)
      .gte('occurred_at', thirtyDaysAgoIso),
    supabase
      .from('resource_collections')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'published'),
    supabase
      .from('resource_offers')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'active'),
    supabase.rpc('get_v2_earnings_summary'),
  ]);

  const readCount = (
    res: PromiseSettledResult<{ count: number | null; error: unknown }>,
    label: string,
  ): MetricValue => {
    if (res.status === 'rejected' || res.value.error) {
      logger.warn(`Dashboard metric query failed: ${label}`);
      return { value: null, error: true };
    }
    return { value: res.value.count ?? 0, error: false };
  };

  const totalResources = readCount(totalResResult, 'totalResources');
  const publishedResources = readCount(publishedResResult, 'publishedResources');
  const draftResources = readCount(draftResResult, 'draftResources');
  const futureScheduled = readCount(futureSchedResult, 'futureScheduled');
  const archivedResources = readCount(archivedResResult, 'archivedResources');
  const activeAffiliatePrograms = readCount(activeProgResult, 'activeAffiliatePrograms');

  const distError =
    totalResources.error ||
    publishedResources.error ||
    draftResources.error ||
    futureScheduled.error ||
    archivedResources.error;

  const pubCount = publishedResources.value ?? 0;
  const draftCount = draftResources.value ?? 0;
  const schedCount = futureScheduled.value ?? 0;
  const archCount = archivedResources.value ?? 0;
  const activeNonArchived = totalResources.value ?? 0;
  const hiddenByCategory = Math.max(0, activeNonArchived - pubCount - draftCount - schedCount);

  const recentResources: DashboardOverviewData['recentResources'] = (() => {
    if (recentResResult.status === 'rejected' || recentResResult.value.error) {
      logger.warn('Dashboard recent resources query failed');
      return { items: [], error: true };
    }
    const rows = (recentResResult.value.data ?? []) as Array<{
      id: string;
      title: string;
      slug: string;
      status: 'draft' | 'scheduled' | 'published' | 'archived';
      updated_at: string;
      logo_path: string | null;
      resource_categories: { name: string } | { name: string }[] | null;
    }>;
    return {
      items: rows.map((r) => {
        const cat = Array.isArray(r.resource_categories)
          ? r.resource_categories[0]
          : r.resource_categories;
        return {
          id: r.id,
          title: r.title,
          slug: r.slug,
          status: r.status,
          updatedAt: r.updated_at,
          categoryName: cat?.name ?? 'Uncategorized',
          logoPath: r.logo_path,
        };
      }),
      error: false,
    };
  })();

  const recentActivity: DashboardOverviewData['recentActivity'] = (() => {
    if (recentAuditResult.status === 'rejected' || recentAuditResult.value.error) {
      logger.warn('Dashboard recent activity query failed');
      return { items: [], error: true };
    }
    const rows = recentAuditResult.value.data ?? [];
    return {
      items: rows.map((row) => ({
        id: row.id,
        action: row.action,
        label: formatAdminActionLabel(row.action, row.entity_type),
        entityType: row.entity_type,
        createdAt: row.created_at,
      })),
      error: false,
    };
  })();

  const categorySummary: CategorySummary = (() => {
    if (
      categoriesResult.status === 'rejected' ||
      categoriesResult.value.error ||
      resourceCatIdsResult.status === 'rejected' ||
      resourceCatIdsResult.value.error
    ) {
      logger.warn('Dashboard category summary query failed');
      return {
        totalCategories: 0,
        activeCategories: 0,
        categoriesWithResources: 0,
        error: true,
      };
    }
    const cats = categoriesResult.value.data ?? [];
    const usedIds = new Set((resourceCatIdsResult.value.data ?? []).map((r) => r.category_id));
    return {
      totalCategories: cats.length,
      activeCategories: cats.filter((c) => c.is_active).length,
      categoriesWithResources: cats.filter((c) => usedIds.has(c.id)).length,
      error: false,
    };
  })();

  const views30d = readCount(views30dResult, 'views30d');
  const clicks30d = readCount(clicks30dResult, 'clicks30d');
  const affClicks30d = readCount(affClicks30dResult, 'affClicks30d');
  const pubCollections = readCount(pubCollectionsResult, 'pubCollections');
  const activeOffers = readCount(activeOffersResult, 'activeOffers');
  const earnData =
    earningsSummaryResult.status === 'fulfilled' && !earningsSummaryResult.value.error
      ? ((earningsSummaryResult.value.data ?? {}) as {
          confirmedBase?: number;
          outstandingConfirmedBase?: number;
          reportingCurrency?: string;
        })
      : {};

  return {
    owner: {
      id: user.id,
      email: user.email ?? null,
      initials: deriveOwnerInitials(user.email),
    },
    metrics: {
      totalResources,
      publishedResources,
      draftResources,
      activeAffiliatePrograms,
    },
    distribution: {
      published: pubCount,
      draft: draftCount,
      scheduled: schedCount,
      archived: archCount,
      hiddenByCategory,
      total: pubCount + draftCount + schedCount + archCount + hiddenByCategory,
      error: distError,
    },
    recentResources,
    recentActivity,
    categorySummary,
    analyticsSummary: {
      enabled: features.analyticsEnabled,
      detailViews30d: views30d.value ?? 0,
      outboundClicks30d: clicks30d.value ?? 0,
      affiliateClicks30d: affClicks30d.value ?? 0,
      error: views30d.error || clicks30d.error || affClicks30d.error,
    },
    v2Summary: {
      publishedCollections: pubCollections.value ?? 0,
      activeOffers: activeOffers.value ?? 0,
      confirmedEarningsBase: Number(earnData.confirmedBase ?? 0),
      outstandingBalanceBase: Number(earnData.outstandingConfirmedBase ?? 0),
      reportingCurrency: earnData.reportingCurrency ?? 'INR',
    },
    systemStatus: {
      ownerVerified: true,
      mfaVerified: true,
      resourcesEnabled: features.resourcesEnabled,
      affiliateLinksEnabled: features.affiliateLinksEnabled,
      analyticsEnabled: features.analyticsEnabled,
      refreshedAt: nowIso,
    },
  };
});
