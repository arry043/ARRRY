import 'server-only';
import { logger } from '@/lib/logger';
import { serviceCategories, type ServiceCategory } from '@/config/services';
import { getPublishedProjects, type ProjectRecord } from '@/content/projects';
import { getPublishedArticles } from '@/lib/content/blog-queries';
import type { BlogArticle } from '@/lib/content/blog-schema';
import { buildPublicAssetUrl } from '@/lib/resources/storage-url';
import {
  getPublicSupabaseConfig,
  getResourcesFeatureConfig,
} from '@/lib/supabase/config';
import { createPublicSupabaseClient } from '@/lib/supabase/public';
import type { PublicResolvedDestination } from '@/lib/affiliates/link-resolver';
import type { Database } from '@/types/database.generated';

type PublicResourceRow = Database['public']['Views']['public_resources']['Row'];
type PublicCategoryRow = Database['public']['Views']['public_resource_categories']['Row'];
type PublicLinkRow = Database['public']['Views']['public_resource_links']['Row'];

export interface PublicCategoryWithCount {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  sortOrder: number;
  resourceCount: number;
}

export interface PublicResourceSummary {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  summary: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  experienceLevel: string;
  experienceNote: string | null;
  pricingModel: string;
  licenseType: string | null;
  pricingNote: string | null;
  startingPrice: number | null;
  pricingCurrency: string | null;
  billingInterval: string | null;
  pricingCheckedAt: string | null;
  logoUrl: string | null;
  logoAlt: string | null;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  isFeatured: boolean;
  publishedAt: string | null;
  lastReviewedAt: string | null;
  updatedAt: string;
  primaryLink: PublicResolvedDestination | null;
}

export interface PublicResourceFull extends PublicResourceSummary {
  reviewBody: string | null;
  personalRecommendation: string | null;
  bestFor: string[];
  thinkTwiceIf: string[];
  pros: string[];
  cons: string[];
  keyFeatures: string[];
  practicalUseCases: string[];
  secondaryLinks: PublicResolvedDestination[];
  relatedArticles: BlogArticle[];
  relatedProjects: ProjectRecord[];
  relatedServices: ServiceCategory[];
  seoTitle: string | null;
  seoDescription: string | null;
}

export interface PublicDirectoryFilter {
  q?: string;
  categorySlug?: string;
  pricing?: string;
  experience?: string;
  openSourceOnly?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export type PublicQueryResult<T> =
  | { status: 'disabled' }
  | { status: 'unavailable' }
  | ({ status: 'ok' } & T);

function pickPublicDestinationFromViews(
  links: readonly PublicLinkRow[],
  affiliateLinksEnabled: boolean,
): {
  primary: PublicResolvedDestination | null;
  secondary: PublicResolvedDestination[];
} {
  const valid = links.filter((l) => {
    if (!l.id || !l.url || !l.label || !l.link_type) return false;
    if (l.is_affiliate && !affiliateLinksEnabled) return false;
    return l.url.startsWith('https://');
  });

  const mapped: PublicResolvedDestination[] = valid.map((l) => ({
    linkId: l.id!,
    linkType: l.link_type!,
    destinationUrl: l.url!,
    label: l.label!,
    isAffiliate: Boolean(l.is_affiliate),
    trackingMode: l.is_affiliate ? (l.allows_redirect ? 'redirect' : 'direct') : 'none',
    disclosureRequired: Boolean(l.is_affiliate),
  }));

  // Priority: eligible affiliate -> official_website -> documentation -> github_repo
  const aff = mapped.find((m) => m.isAffiliate);
  const official = mapped.find((m) => m.linkType === 'official_website');
  const docs = mapped.find((m) => m.linkType === 'documentation');
  const gh = mapped.find((m) => m.linkType === 'github_repo');
  const primary = aff ?? official ?? docs ?? gh ?? null;

  const secondary = mapped.filter(
    (m) => !primary || m.linkId !== primary.linkId,
  );

  return { primary, secondary };
}

function mapPublicRowToSummary(
  row: PublicResourceRow,
  links: readonly PublicLinkRow[],
  supabaseUrl: string,
  affiliateLinksEnabled: boolean,
): PublicResourceSummary {
  const { primary } = pickPublicDestinationFromViews(links, affiliateLinksEnabled);
  return {
    id: row.id!,
    title: row.title!,
    slug: row.slug!,
    tagline: row.tagline ?? '',
    summary: row.summary ?? '',
    categoryId: row.category_id!,
    categorySlug: row.category_slug!,
    categoryName: row.category_name!,
    experienceLevel: row.experience_level ?? 'research_based',
    experienceNote: row.experience_note ?? null,
    pricingModel: row.pricing_model ?? 'freemium',
    licenseType: row.license_type ?? null,
    pricingNote: row.pricing_note ?? null,
    startingPrice: row.starting_price ?? null,
    pricingCurrency: row.pricing_currency ?? null,
    billingInterval: row.billing_interval ?? null,
    pricingCheckedAt: row.pricing_checked_at ?? null,
    logoUrl: buildPublicAssetUrl(row.logo_path, supabaseUrl),
    logoAlt: row.logo_alt ?? null,
    coverImageUrl: buildPublicAssetUrl(row.cover_image_path, supabaseUrl),
    coverImageAlt: row.cover_image_alt ?? null,
    isFeatured: Boolean(row.is_featured),
    publishedAt: row.published_at ?? null,
    lastReviewedAt: row.last_reviewed_at ?? null,
    updatedAt: row.updated_at ?? new Date().toISOString(),
    primaryLink: primary,
  };
}

export async function getPublicDirectoryData(
  filters: PublicDirectoryFilter,
): Promise<
  PublicQueryResult<{
    featured: PublicResourceSummary[];
    items: PublicResourceSummary[];
    total: number;
    categories: PublicCategoryWithCount[];
    activeCategory: PublicCategoryWithCount | null;
    affiliateLinksEnabled: boolean;
    analyticsEnabled: boolean;
  }>
> {
  const features = getResourcesFeatureConfig();
  if (!features.resourcesEnabled) {
    return { status: 'disabled' };
  }

  let supabase;
  let pubConfig;
  try {
    pubConfig = getPublicSupabaseConfig();
    supabase = createPublicSupabaseClient();
  } catch (err) {
    logger.warn('Public resources config unavailable', { error: err });
    return { status: 'unavailable' };
  }

  if (!supabase || !pubConfig) {
    return { status: 'disabled' };
  }

  try {
    const [catsRes, allCatIdsRes] = await Promise.all([
      supabase
        .from('public_resource_categories')
        .select('id, name, slug, description, icon, sort_order')
        .order('sort_order', { ascending: true }),
      supabase.from('public_resources').select('category_id'),
    ]);

    if (catsRes.error || allCatIdsRes.error) {
      logger.warn('Public directory category query failed');
      return { status: 'unavailable' };
    }

    const counts = new Map<string, number>();
    for (const r of allCatIdsRes.data ?? []) {
      if (r.category_id) {
        counts.set(r.category_id, (counts.get(r.category_id) ?? 0) + 1);
      }
    }

    const categories: PublicCategoryWithCount[] = (
      (catsRes.data ?? []) as PublicCategoryRow[]
    ).map((c) => ({
      id: c.id!,
      name: c.name!,
      slug: c.slug!,
      description: c.description ?? '',
      icon: c.icon ?? 'Box',
      sortOrder: c.sort_order ?? 100,
      resourceCount: counts.get(c.id!) ?? 0,
    }));

    const activeCategory = filters.categorySlug
      ? categories.find((c) => c.slug === filters.categorySlug) ?? null
      : null;

    if (filters.categorySlug && !activeCategory) {
      return {
        status: 'ok',
        featured: [],
        items: [],
        total: 0,
        categories,
        activeCategory: null,
        affiliateLinksEnabled: features.affiliateLinksEnabled,
        analyticsEnabled: features.analyticsEnabled,
      };
    }

    // Featured (only on unfiltered main directory)
    const isUnfiltered =
      !filters.q?.trim() &&
      !filters.categorySlug &&
      (!filters.pricing || filters.pricing === 'all') &&
      (!filters.experience || filters.experience === 'all') &&
      !filters.openSourceOnly;

    let featured: PublicResourceSummary[] = [];
    if (isUnfiltered) {
      const { data: featRows } = await supabase
        .from('public_resources')
        .select('*')
        .eq('is_featured', true)
        .order('sort_order', { ascending: true })
        .order('published_at', { ascending: false })
        .limit(3);

      const featIds = (featRows ?? []).map((r) => r.id!).filter(Boolean);
      const { data: featLinks } = featIds.length
        ? await supabase
            .from('public_resource_links')
            .select('*')
            .in('resource_id', featIds)
        : { data: [] as PublicLinkRow[] };

      featured = (featRows ?? []).map((r) =>
        mapPublicRowToSummary(
          r,
          (featLinks ?? []).filter((l) => l.resource_id === r.id),
          pubConfig.url,
          features.affiliateLinksEnabled,
        ),
      );
    }

    const pageSize = 9;
    const page = Math.max(1, Number(filters.page) || 1);
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase.from('public_resources').select('*', { count: 'exact' });

    if (activeCategory) {
      query = query.eq('category_id', activeCategory.id);
    }
    if (filters.q?.trim()) {
      const q = filters.q.trim().replace(/[%_,()]/g, ' ');
      query = query.or(
        `title.ilike.%${q}%,tagline.ilike.%${q}%,summary.ilike.%${q}%,category_name.ilike.%${q}%`,
      );
    }
    if (filters.pricing && filters.pricing !== 'all') {
      query = query.eq('pricing_model', filters.pricing);
    }
    if (filters.experience && filters.experience !== 'all') {
      query = query.eq('experience_level', filters.experience);
    }
    if (filters.openSourceOnly) {
      query = query.not('license_type', 'is', null).not('license_type', 'ilike', '%proprietary%');
    }

    switch (filters.sort) {
      case 'recent':
        query = query.order('created_at', { ascending: false });
        break;
      case 'updated':
        query = query.order('updated_at', { ascending: false });
        break;
      case 'name':
        query = query.order('title', { ascending: true });
        break;
      default:
        query = query
          .order('is_featured', { ascending: false })
          .order('sort_order', { ascending: true })
          .order('published_at', { ascending: false });
    }

    const { data: rows, count, error: listErr } = await query.range(from, to);
    if (listErr) {
      logger.warn('Public directory list query failed');
      return { status: 'unavailable' };
    }

    const rowIds = (rows ?? []).map((r) => r.id!).filter(Boolean);
    const { data: linkRows } = rowIds.length
      ? await supabase
          .from('public_resource_links')
          .select('*')
          .in('resource_id', rowIds)
      : { data: [] as PublicLinkRow[] };

    const items = (rows ?? []).map((r) =>
      mapPublicRowToSummary(
        r,
        (linkRows ?? []).filter((l) => l.resource_id === r.id),
        pubConfig.url,
        features.affiliateLinksEnabled,
      ),
    );

    return {
      status: 'ok',
      featured,
      items,
      total: count ?? 0,
      categories,
      activeCategory,
      affiliateLinksEnabled: features.affiliateLinksEnabled,
      analyticsEnabled: features.analyticsEnabled,
    };
  } catch (err) {
    logger.warn('Public directory query threw exception', { error: err });
    return { status: 'unavailable' };
  }
}

export async function getPublicResourceDetailBySlug(
  slug: string,
): Promise<
  | PublicQueryResult<{
      resource: PublicResourceFull | null;
      relatedResources: PublicResourceSummary[];
      affiliateLinksEnabled: boolean;
      analyticsEnabled: boolean;
    }>
  | { status: 'redirect'; targetSlug: string }
> {
  const features = getResourcesFeatureConfig();
  if (!features.resourcesEnabled) {
    return { status: 'disabled' };
  }

  let supabase;
  let pubConfig;
  try {
    pubConfig = getPublicSupabaseConfig();
    supabase = createPublicSupabaseClient();
  } catch {
    return { status: 'unavailable' };
  }

  if (!supabase || !pubConfig) {
    return { status: 'disabled' };
  }

  try {
    const { data: row, error } = await supabase
      .from('public_resources')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      return { status: 'unavailable' };
    }

    if (!row) {
      const { data: histRow } = await supabase
        .from('resource_slug_history')
        .select('resource_id')
        .eq('old_slug', slug)
        .maybeSingle();

      if (histRow?.resource_id) {
        const { data: targetRow } = await supabase
          .from('public_resources')
          .select('slug')
          .eq('id', histRow.resource_id)
          .maybeSingle();

        if (targetRow?.slug && targetRow.slug !== slug) {
          return {
            status: 'redirect',
            targetSlug: targetRow.slug,
          };
        }
      }

      return {
        status: 'ok',
        resource: null,
        relatedResources: [],
        affiliateLinksEnabled: features.affiliateLinksEnabled,
        analyticsEnabled: features.analyticsEnabled,
      };
    }

    const [{ data: links }, { data: relRows }] = await Promise.all([
      supabase
        .from('public_resource_links')
        .select('*')
        .eq('resource_id', row.id!)
        .order('sort_order', { ascending: true }),
      supabase
        .from('public_resources')
        .select('*')
        .eq('category_id', row.category_id!)
        .neq('id', row.id!)
        .order('is_featured', { ascending: false })
        .order('sort_order', { ascending: true })
        .limit(3),
    ]);

    const relIds = (relRows ?? []).map((r) => r.id!).filter(Boolean);
    const { data: relLinks } = relIds.length
      ? await supabase.from('public_resource_links').select('*').in('resource_id', relIds)
      : { data: [] as PublicLinkRow[] };

    const { primary, secondary } = pickPublicDestinationFromViews(
      links ?? [],
      features.affiliateLinksEnabled,
    );
    const base = mapPublicRowToSummary(
      row,
      links ?? [],
      pubConfig.url,
      features.affiliateLinksEnabled,
    );

    const publishedBlogs = getPublishedArticles();
    const publishedProjects = getPublishedProjects();
    const blogSlugSet = new Set(row.related_blog_slugs ?? []);
    const projectSlugSet = new Set(row.related_project_slugs ?? []);
    const serviceSlugSet = new Set(row.related_service_slugs ?? []);

    const resource: PublicResourceFull = {
      ...base,
      primaryLink: primary,
      reviewBody: row.review_body ?? null,
      personalRecommendation: row.personal_recommendation ?? null,
      bestFor: row.best_for ?? [],
      thinkTwiceIf: row.think_twice_if ?? [],
      pros: row.pros ?? [],
      cons: row.cons ?? [],
      keyFeatures: row.key_features ?? [],
      practicalUseCases: row.practical_use_cases ?? [],
      secondaryLinks: secondary,
      relatedArticles: publishedBlogs.filter((b) => blogSlugSet.has(b.slug)).slice(0, 3),
      relatedProjects: publishedProjects.filter((p) => projectSlugSet.has(p.slug)).slice(0, 3),
      relatedServices: serviceCategories.filter((s) => serviceSlugSet.has(s.slug)),
      seoTitle: row.seo_title ?? null,
      seoDescription: row.seo_description ?? null,
    };

    const relatedResources = (relRows ?? []).map((r) =>
      mapPublicRowToSummary(
        r,
        (relLinks ?? []).filter((l) => l.resource_id === r.id),
        pubConfig.url,
        features.affiliateLinksEnabled,
      ),
    );

    return {
      status: 'ok',
      resource,
      relatedResources,
      affiliateLinksEnabled: features.affiliateLinksEnabled,
      analyticsEnabled: features.analyticsEnabled,
    };
  } catch (err) {
    logger.warn('Public resource detail query failed', { error: err });
    return { status: 'unavailable' };
  }
}

/** Reverse lookup for Phase-11: fetch up to 3 published resources referencing a blog, project, or service slug. */
export async function getPublicResourcesForContent(options: {
  blogSlug?: string;
  projectSlug?: string;
  serviceSlug?: string;
}): Promise<{
  resources: PublicResourceSummary[];
  analyticsEnabled: boolean;
}> {
  const features = getResourcesFeatureConfig();
  if (!features.resourcesEnabled) {
    return { resources: [], analyticsEnabled: false };
  }

  let supabase;
  let pubConfig;
  try {
    pubConfig = getPublicSupabaseConfig();
    supabase = createPublicSupabaseClient();
  } catch {
    return { resources: [], analyticsEnabled: false };
  }

  if (!supabase || !pubConfig) {
    return { resources: [], analyticsEnabled: false };
  }

  try {
    let query = supabase.from('public_resources').select('*');
    if (options.blogSlug) {
      query = query.contains('related_blog_slugs', [options.blogSlug]);
    } else if (options.projectSlug) {
      query = query.contains('related_project_slugs', [options.projectSlug]);
    } else if (options.serviceSlug) {
      query = query.contains('related_service_slugs', [options.serviceSlug]);
    } else {
      return { resources: [], analyticsEnabled: features.analyticsEnabled };
    }

    const { data: rows, error } = await query
      .order('is_featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .limit(3);

    if (error || !rows || rows.length === 0) {
      return { resources: [], analyticsEnabled: features.analyticsEnabled };
    }

    const ids = rows.map((r) => r.id!).filter(Boolean);
    const { data: linkRows } = await supabase
      .from('public_resource_links')
      .select('*')
      .in('resource_id', ids);

    return {
      resources: rows.map((r) =>
        mapPublicRowToSummary(
          r,
          (linkRows ?? []).filter((l) => l.resource_id === r.id),
          pubConfig.url,
          features.affiliateLinksEnabled,
        ),
      ),
      analyticsEnabled: features.analyticsEnabled,
    };
  } catch {
    return { resources: [], analyticsEnabled: false };
  }
}
