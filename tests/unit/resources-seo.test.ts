import { describe, expect, it, vi } from 'vitest';
import { siteConfig } from '@/config/site';
import {
  buildDirectoryMetadata,
  buildResourceDetailMetadata,
  hasGenuineReview,
  stripBrandSuffix,
} from '@/lib/resources/seo';
import {
  createItemListJsonLd,
  createResourceDetailJsonLd,
  serializeJsonLd,
} from '@/lib/structured-data';
import type { PublicResourceFull } from '@/lib/resources/public-queries';

function makeMockResource(overrides: Partial<PublicResourceFull> = {}): PublicResourceFull {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Vercel',
    slug: 'vercel',
    tagline: 'Frontend cloud platform',
    summary: 'Managed edge deployment and serverless platform.',
    categoryId: '22222222-2222-4222-8222-222222222222',
    categorySlug: 'cloud-hosting',
    categoryName: 'Cloud Hosting',
    experienceLevel: 'production_tested',
    experienceNote: 'Used for Next.js production workloads.',
    pricingModel: 'freemium',
    licenseType: 'Proprietary',
    pricingNote: 'Free hobby tier',
    startingPrice: 20,
    pricingCurrency: 'USD',
    billingInterval: 'monthly',
    pricingCheckedAt: '2026-12-20T00:00:00Z',
    isFeatured: true,
    logoUrl: null,
    logoAlt: null,
    coverImageUrl: null,
    coverImageAlt: null,
    reviewBody: '## Review\n\nReliable Git-driven deployments with zero-config preview URLs.',
    personalRecommendation: 'Recommended for Next.js production apps.',
    bestFor: ['Next.js teams'],
    thinkTwiceIf: ['Need bare-metal GPU clusters'],
    pros: ['Fast previews'],
    cons: ['Bandwidth overage costs'],
    keyFeatures: ['Edge CDN'],
    practicalUseCases: ['SaaS apps'],
    relatedArticles: [],
    relatedProjects: [],
    relatedServices: [],
    seoTitle: null,
    seoDescription: null,
    publishedAt: '2026-12-01T00:00:00Z',
    lastReviewedAt: '2026-12-20T00:00:00Z',
    updatedAt: '2026-12-28T00:00:00Z',
    primaryLink: null,
    secondaryLinks: [],
    ...overrides,
  };
}

describe('resources SEO & canonical utilities (Phase 12)', () => {
  it('strips duplicate brand suffix cleanly', () => {
    expect(stripBrandSuffix('Cloud Hosting | ARRRY')).toBe('Cloud Hosting');
    expect(stripBrandSuffix('Cloud Hosting | arrry')).toBe('Cloud Hosting');
    expect(stripBrandSuffix('Cloud Hosting')).toBe('Cloud Hosting');
  });

  it('builds directory canonicals and marks arbitrary filter combos noindex', () => {
    const base = buildDirectoryMetadata({
      basePath: '/resources',
      title: 'Developer Resources & Recommended Tools',
      description: 'Curated tools.',
      page: 1,
      hasFilters: false,
    });
    expect(base.alternates?.canonical).toBe(`${siteConfig.url}/resources`);
    expect(base.robots).toEqual({ index: true, follow: true });

    const page2 = buildDirectoryMetadata({
      basePath: '/resources',
      title: 'Developer Resources & Recommended Tools',
      description: 'Curated tools.',
      page: 2,
      hasFilters: false,
    });
    expect(page2.alternates?.canonical).toBe(`${siteConfig.url}/resources?page=2`);
    expect(page2.robots).toEqual({ index: true, follow: true });

    const filtered = buildDirectoryMetadata({
      basePath: '/resources',
      title: 'Developer Resources & Recommended Tools',
      description: 'Curated tools.',
      page: 2,
      hasFilters: true,
    });
    expect(filtered.alternates?.canonical).toBe(`${siteConfig.url}/resources`);
    expect(filtered.robots).toEqual({ index: false, follow: false });
  });

  it('only uses Review title when genuine review content exists and avoids duplicate ARRRY suffix', () => {
    const reviewed = makeMockResource({ seoTitle: 'Vercel Review | ARRRY' });
    const metaReviewed = buildResourceDetailMetadata(reviewed);
    expect(metaReviewed.title).toBe('Vercel Review');
    expect(metaReviewed.openGraph?.title).toBe('Vercel Review | ARRRY');

    const unreviewed = makeMockResource({
      reviewBody: null,
      personalRecommendation: null,
      seoTitle: null,
    });
    expect(hasGenuineReview(unreviewed)).toBe(false);
    const metaUnreviewed = buildResourceDetailMetadata(unreviewed);
    expect(String(metaUnreviewed.title)).not.toContain('Review');
    expect(metaUnreviewed.alternates?.canonical).toBe(`${siteConfig.url}/resources/vercel`);
  });

  it('builds honest JSON-LD without fabricating ratings or calling research_based a Review', () => {
    const prod = makeMockResource({ experienceLevel: 'production_tested' });
    const graph = createResourceDetailJsonLd(prod);
    expect(graph).toHaveLength(2);
    const webPage = graph[1] as { mainEntity: Record<string, unknown> };
    expect(webPage.mainEntity['@type']).toBe('SoftwareApplication');
    expect(webPage.mainEntity.aggregateRating).toBeUndefined();
    expect(webPage.mainEntity.review).toBeDefined();

    const research = makeMockResource({ experienceLevel: 'research_based' });
    const researchGraph = createResourceDetailJsonLd(research);
    const researchWebPage = researchGraph[1] as { mainEntity: Record<string, unknown> };
    expect(researchWebPage.mainEntity.review).toBeUndefined();

    const xssSerialized = serializeJsonLd({
      text: '</script><script>alert(1)</script>',
    });
    expect(xssSerialized).not.toContain('</script>');
    expect(xssSerialized).toContain('\\u003c/script>');

    const listSchema = createItemListJsonLd([
      { name: 'Vercel', path: '/resources/vercel', description: 'Cloud' },
    ]);
    expect(listSchema.numberOfItems).toBe(1);
    expect(listSchema.itemListElement[0].url).toBe(`${siteConfig.url}/resources/vercel`);
  });

  it('sitemap falls back cleanly when RESOURCES_ENABLED=false', async () => {
    vi.stubEnv('RESOURCES_ENABLED', 'false');
    const { default: sitemap } = await import('@/app/sitemap');
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain(`${siteConfig.url}/`);
    expect(urls).toContain(`${siteConfig.url}/disclosure`);
    expect(urls).not.toContain(`${siteConfig.url}/resources`);
    vi.unstubAllEnvs();
  });
});
