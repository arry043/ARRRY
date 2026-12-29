import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { blogArticles } from '@/content/blog';
import {
  filterPublishedArticles,
  getAdjacentArticles,
  getArticleHeadings,
  getBlogRouteParams,
  getBlogArticleStructuredData,
  getFeaturedArticle,
  getPublishedArticleBySlug,
  getPublishedArticles,
  getPublishedBlogCategories,
  getPublishedBlogTags,
  getRelatedArticles,
  isArticlePublic,
} from '@/lib/content/blog-queries';
import {
  validateBlogRegistry,
  type BlogArticle,
} from '@/lib/content/blog-schema';

describe('Blog content registry & retrieval (Phase 10)', () => {
  it('defines unique IDs and slugs across all blog articles', () => {
    const ids = new Set(blogArticles.map((a) => a.id));
    const slugs = new Set(blogArticles.map((a) => a.slug));
    expect(ids.size).toBe(blogArticles.length);
    expect(slugs.size).toBe(blogArticles.length);
  });

  it('registers future article routes without publishing their content early', () => {
    const routes = getBlogRouteParams().map(({ slug }) => slug);
    const before = new Date('2026-12-16T08:59:00Z');
    const after = new Date('2026-12-16T09:16:00Z');
    const newlyPublic = getPublishedArticles(undefined, after).filter(
      ({ slug }) => !getPublishedArticleBySlug(slug, undefined, before),
    );

    expect(newlyPublic).toHaveLength(4);
    for (const { slug } of newlyPublic) {
      expect(routes).toContain(slug);
    }
    expect(routes).toContain('workflow-automation-reliability-scheduled');
    expect(routes).not.toContain('cloud-deployment-fundamentals-draft');
    expect(getPublishedArticleBySlug('workflow-automation-reliability-scheduled', undefined, after))
      .toBeUndefined();
  });

  it('excludes draft and future-scheduled articles from public queries', () => {
    const now = new Date('2026-12-16T00:00:00Z');
    const published = getPublishedArticles(blogArticles, now);

    expect(published.length).toBeGreaterThanOrEqual(3);
    expect(published.every((a) => isArticlePublic(a, now))).toBe(true);

    expect(
      getPublishedArticleBySlug(
        'cloud-deployment-fundamentals-draft',
        blogArticles,
        now,
      ),
    ).toBeUndefined();
    expect(
      getPublishedArticleBySlug(
        'workflow-automation-reliability-scheduled',
        blogArticles,
        now,
      ),
    ).toBeUndefined();
    expect(
      getPublishedArticleBySlug('non-existent-article', blogArticles, now),
    ).toBeUndefined();
  });

  it('releases scheduled articles only when publishedAt <= now', () => {
    const beforeRelease = new Date('2098-12-31T23:59:59Z');
    const afterRelease = new Date('2099-01-16T00:00:00Z');

    expect(
      getPublishedArticleBySlug(
        'workflow-automation-reliability-scheduled',
        blogArticles,
        beforeRelease,
      ),
    ).toBeUndefined();

    const released = getPublishedArticleBySlug(
      'workflow-automation-reliability-scheduled',
      blogArticles,
      afterRelease,
    );
    expect(released).toBeDefined();
    expect(released?.status).toBe('scheduled');
  });

  it('returns only categories and tags that have published articles', () => {
    const now = new Date('2026-12-16T00:00:00Z');
    const categories = getPublishedBlogCategories(blogArticles, now).map(
      (c) => c.id,
    );
    expect(categories).toContain('web-development');
    expect(categories).toContain('artificial-intelligence');
    expect(categories).not.toContain('cloud-devops');
    expect(categories).not.toContain('automation');

    const tags = getPublishedBlogTags(blogArticles, now).map((t) => t.id);
    expect(tags).toContain('architecture');
    expect(tags).not.toContain('cloud-infrastructure');
  });

  it('filters published articles by category, tag, and search query', () => {
    const now = new Date('2026-12-16T00:00:00Z');

    expect(
      filterPublishedArticles(
        { category: 'web-development' },
        blogArticles,
        now,
      ),
    ).toHaveLength(1);

    expect(
      filterPublishedArticles({ tag: 'rag' }, blogArticles, now),
    ).toHaveLength(1);

    expect(
      filterPublishedArticles({ query: 'API Design' }, blogArticles, now),
    ).toHaveLength(1);

    expect(
      filterPublishedArticles({ query: 'cloud deployment' }, blogArticles, now),
    ).toHaveLength(0);
  });

  it('selects a featured article, related articles, adjacent navigation, and TOC headings', () => {
    const now = new Date('2026-12-16T00:00:00Z');
    const featured = getFeaturedArticle(blogArticles, now);
    expect(featured?.slug).toBe('modern-web-application-architecture');

    if (!featured) throw new Error('Expected featured article');

    const headings = getArticleHeadings(featured);
    expect(headings.length).toBeGreaterThanOrEqual(3);

    const related = getRelatedArticles(featured, 3, blogArticles, now);
    expect(related.length).toBeGreaterThanOrEqual(1);
    expect(related.some((a) => a.slug === featured.slug)).toBe(false);

    const adjacent = getAdjacentArticles(featured.slug, blogArticles, now);
    expect(adjacent.next).toBeNull();
    expect(adjacent.previous).not.toBeNull();
  });

  it('generates valid BlogPosting structured data and includes only published articles in sitemap', async () => {
    const published = getPublishedArticles();
    const first = published[0];
    if (!first) throw new Error('Expected at least one published article');

    const jsonLd = getBlogArticleStructuredData(first);
    expect(jsonLd['@type']).toBe('BlogPosting');
    expect(jsonLd.headline).toBe(first.title);
    expect(jsonLd.datePublished).toBe(first.publishedAt);

    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls.some((u) => u.endsWith(`/blog/${first.slug}`))).toBe(true);
    expect(
      urls.some((u) => u.endsWith('/blog/cloud-deployment-fundamentals-draft')),
    ).toBe(false);
    expect(
      urls.some((u) =>
        u.endsWith('/blog/workflow-automation-reliability-scheduled'),
      ),
    ).toBe(false);
  });

  it('rejects duplicate slugs and invalid updatedAt dates in validateBlogRegistry', () => {
    const sample = blogArticles[0] as BlogArticle;
    expect(() => validateBlogRegistry([sample, sample])).toThrow(
      /Duplicate blog article/,
    );

    const invalidDates: BlogArticle = {
      ...sample,
      id: 'unique-id-1',
      slug: 'unique-slug-1',
      publishedAt: '2026-12-10T09:00:00Z',
      updatedAt: '2026-12-01T09:00:00Z',
    };
    expect(() => validateBlogRegistry([invalidDates])).toThrow(
      /updatedAt cannot be earlier/,
    );
  });
});
