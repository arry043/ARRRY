import { describe, expect, it } from 'vitest';
import { isServiceSlug } from '@/config/services';
import { getServiceStructuredData } from '@/content/services';
import {
  getBlogArticleStructuredData,
  getPublishedArticles,
} from '@/lib/content/blog-queries';
import {
  getCategoriesForService,
  getRelatedServiceForCategory,
} from '@/lib/content/blog-service-links';
import {
  createOrganizationJsonLd,
  createWebSiteJsonLd,
} from '@/lib/structured-data';

const AFTER_PHASE_B_RELEASE = new Date('2026-12-16T10:00:00Z');

describe('SEO Phase B content clusters', () => {
  it('publishes service-led articles for mobile, UI/UX, cloud and automation after release window', () => {
    const slugs = getPublishedArticles(undefined, AFTER_PHASE_B_RELEASE).map(
      (article) => article.slug,
    );
    expect(slugs).toContain('mobile-app-planning-guide');
    expect(slugs).toContain('ui-ux-design-for-software-products');
    expect(slugs).toContain('cloud-devops-for-growing-products');
    expect(slugs).toContain('business-automation-without-chaos');
  });

  it('links every published article category to a matching service page', () => {
    for (const article of getPublishedArticles(undefined, AFTER_PHASE_B_RELEASE)) {
      const service = getRelatedServiceForCategory(article.category);
      expect(service.href).toMatch(/^\/services\/[a-z0-9-]+$/);
      expect(getCategoriesForService(service.slug)).toContain(
        article.category,
      );
    }
  });

  it('keeps author, date and cover metadata complete on published articles', () => {
    for (const article of getPublishedArticles(undefined, AFTER_PHASE_B_RELEASE)) {
      expect(article.author.name.length).toBeGreaterThan(0);
      expect(article.publishedAt).toBeTruthy();
      expect(article.coverImage?.alt.length).toBeGreaterThan(0);
    }
  });

  it('uses only valid internal routes in published article markdown links', () => {
    const published = getPublishedArticles(undefined, AFTER_PHASE_B_RELEASE);
    const publishedSlugs = new Set(published.map((a) => a.slug));
    const linkPattern = /\]\((\/[^)]+)\)/g;

    for (const article of published) {
      const textBlocks = article.content
        .filter((b): b is Extract<typeof b, { type: 'paragraph' }> => b.type === 'paragraph')
        .map((b) => b.text)
        .join('\n');

      for (const match of textBlocks.matchAll(linkPattern)) {
        const href = match[1].split('?')[0];
        if (href.startsWith('/services/')) {
          const slug = href.replace('/services/', '');
          expect(isServiceSlug(slug), `Invalid service link ${href} in ${article.slug}`).toBe(true);
        } else if (href.startsWith('/blog/')) {
          const slug = href.replace('/blog/', '');
          expect(publishedSlugs.has(slug), `Invalid blog link ${href} in ${article.slug}`).toBe(true);
        }
      }
    }
  });
});

describe('Brand & entity schema', () => {
  it('emits a stable Organization @id with verified sameAs only', () => {
    const organization = createOrganizationJsonLd('https://arrry.in');
    expect(organization['@id']).toBe('https://arrry.in/#organization');
    expect(organization.sameAs).toEqual(['https://github.com/arry043']);
    expect(organization.disambiguatingDescription).toContain('A-R-R-R-Y');
    expect(organization.disambiguatingDescription).toContain('not the');
  });

  it('links WebSite, Service, and BlogPosting schemas to the Organization entity', () => {
    const website = createWebSiteJsonLd('https://arrry.in');
    expect(website.publisher).toEqual({
      '@id': 'https://arrry.in/#organization',
    });

    const serviceSchema = getServiceStructuredData('ai-machine-learning');
    expect(serviceSchema.provider['@id']).toMatch(/\/#organization$/);

    const [article] = getPublishedArticles(undefined, AFTER_PHASE_B_RELEASE);
    const blogSchema = getBlogArticleStructuredData(article);
    expect(blogSchema.publisher['@id']).toMatch(/\/#organization$/);
  });
});
