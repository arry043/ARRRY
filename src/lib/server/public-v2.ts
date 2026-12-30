import 'server-only';
import { createPublicSupabaseClient } from '@/lib/supabase/public';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';

export interface PublicCollectionSummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  icon: string;
  isFeatured: boolean;
  publishedAt: string | null;
  updatedAt: string;
  resourceCount: number;
}

export interface PublicOfferSummary {
  id: string;
  resourceId: string;
  resourceTitle: string;
  resourceSlug: string;
  slug: string;
  title: string;
  description: string;
  offerType: string;
  discountType: string;
  discountValue: number | null;
  currency: string | null;
  couponCode: string | null;
  destinationUrl: string;
  redemptionInstructions: string | null;
  terms: string | null;
  termsUrl: string | null;
  eligibility: string | null;
  expiresAt: string | null;
  isFeatured: boolean;
  lastVerifiedAt: string | null;
  isAffiliateEligible: boolean;
}

export async function listPublicCollections(): Promise<PublicCollectionSummary[]> {
  if (!getResourcesFeatureConfig().resourcesEnabled) return [];

  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];
    const [{ data: collections, error }, { data: memberships }] = await Promise.all([
      supabase
        .from('public_resource_collections')
        .select('id, slug, title, subtitle, description, icon, is_featured, published_at, updated_at')
        .order('sort_order', { ascending: true }),
      supabase.from('public_collection_resources').select('collection_id'),
    ]);

    if (error || !collections) return [];
    const counts = new Map<string, number>();
    for (const m of memberships ?? []) {
      if (m.collection_id) {
        counts.set(m.collection_id, (counts.get(m.collection_id) ?? 0) + 1);
      }
    }

    // Exclude empty collections from public listing & sitemap
    return collections
      .filter((c) => c.id && c.slug && (counts.get(c.id) ?? 0) > 0)
      .map((c) => ({
        id: c.id!,
        slug: c.slug!,
        title: c.title!,
        subtitle: c.subtitle,
        description: c.description ?? '',
        icon: c.icon ?? 'Layers3',
        isFeatured: Boolean(c.is_featured),
        publishedAt: c.published_at,
        updatedAt: c.updated_at!,
        resourceCount: counts.get(c.id!) ?? 0,
      }));
  } catch {
    return [];
  }
}

export async function getPublicCollectionBySlug(slug: string) {
  if (!getResourcesFeatureConfig().resourcesEnabled) return null;

  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return null;

    const { data: col } = await supabase
      .from('public_resource_collections')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (!col || !col.id) return null;

    const { data: items } = await supabase
      .from('public_collection_resources')
      .select('resource_id, editorial_note, sort_order, is_featured')
      .eq('collection_id', col.id)
      .order('sort_order', { ascending: true });

    const resourceIds = (items ?? []).map((i) => i.resource_id).filter(Boolean) as string[];
    if (resourceIds.length === 0) return null;

    const { data: resources } = await supabase
      .from('public_resources')
      .select('id, slug, title, tagline, summary, experience_level, pricing_model, category_id')
      .in('id', resourceIds);

    const resMap = new Map((resources ?? []).map((r) => [r.id, r]));
    const curatedItems = (items ?? [])
      .map((item) => {
        const r = item.resource_id ? resMap.get(item.resource_id) : null;
        if (!r) return null;
        return {
          id: r.id!,
          slug: r.slug!,
          title: r.title!,
          tagline: r.tagline,
          summary: r.summary,
          experienceLevel: r.experience_level ?? 'research_based',
          pricingModel: r.pricing_model ?? 'freemium',
          editorialNote: item.editorial_note,
          isFeatured: Boolean(item.is_featured),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (curatedItems.length === 0) return null;

    return {
      collection: col,
      items: curatedItems,
    };
  } catch {
    return null;
  }
}

export async function listPublicOffers(resourceId?: string): Promise<PublicOfferSummary[]> {
  if (!getResourcesFeatureConfig().resourcesEnabled) return [];

  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];
    let query = supabase
      .from('public_resource_offers')
      .select('*')
      .order('is_featured', { ascending: false })
      .order('updated_at', { ascending: false });

    if (resourceId) {
      query = query.eq('resource_id', resourceId);
    }

    const { data: offers, error } = await query;
    if (error || !offers || offers.length === 0) return [];

    const resIds = Array.from(new Set(offers.map((o) => o.resource_id).filter(Boolean))) as string[];
    const { data: resources } = await supabase
      .from('public_resources')
      .select('id, title, slug')
      .in('id', resIds);

    const resMap = new Map((resources ?? []).map((r) => [r.id, r]));

    return offers
      .filter((o) => o.id && o.slug && o.resource_id && resMap.has(o.resource_id))
      .map((o) => {
        const res = resMap.get(o.resource_id!)!;
        return {
          id: o.id!,
          resourceId: o.resource_id!,
          resourceTitle: res.title!,
          resourceSlug: res.slug!,
          slug: o.slug!,
          title: o.title!,
          description: o.description ?? '',
          offerType: o.offer_type ?? 'other',
          discountType: o.discount_type ?? 'none',
          discountValue: o.discount_value,
          currency: o.currency,
          couponCode: o.coupon_code,
          destinationUrl: o.destination_url!,
          redemptionInstructions: o.redemption_instructions,
          terms: o.terms,
          termsUrl: o.terms_url,
          eligibility: o.eligibility,
          expiresAt: o.expires_at,
          isFeatured: Boolean(o.is_featured),
          lastVerifiedAt: o.last_verified_at,
          isAffiliateEligible: Boolean(o.is_affiliate_eligible),
        };
      });
  } catch {
    return [];
  }
}

export async function getPublicOfferBySlug(slug: string): Promise<PublicOfferSummary | null> {
  const all = await listPublicOffers();
  return all.find((o) => o.slug === slug) ?? null;
}
