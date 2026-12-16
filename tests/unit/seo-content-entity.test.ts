import { describe, expect, it } from 'vitest';
import { getPublishedArticles } from '@/lib/content/blog-queries';
import {
  getCategoriesForService,
  getRelatedServiceForCategory,
} from '@/lib/content/blog-service-links';
import {
  createOrganizationJsonLd,
  createWebSiteJsonLd,
} from '@/lib/structured-data';

describe('SEO Phase B content clusters', () => {
  it('publishes service-led articles for mobile, UI/UX, cloud and automation', () => {
    const slugs = getPublishedArticles().map((article) => article.slug);
    expect(slugs).toContain('mobile-app-planning-guide');
    expect(slugs).toContain('ui-ux-design-for-software-products');
    expect(slugs).toContain('cloud-devops-for-growing-products');
    expect(slugs).toContain('business-automation-without-chaos');
  });

  it('links every published article category to a matching service page', () => {
    for (const article of getPublishedArticles()) {
      const service = getRelatedServiceForCategory(article.category);
      expect(service.href).toMatch(/^\/services\/[a-z0-9-]+$/);
      expect(getCategoriesForService(service.slug)).toContain(
        article.category,
      );
    }
  });

  it('keeps author, date and cover metadata complete on published articles', () => {
    for (const article of getPublishedArticles()) {
      expect(article.author.name.length).toBeGreaterThan(0);
      expect(article.publishedAt).toBeTruthy();
      expect(article.coverImage?.alt.length).toBeGreaterThan(0);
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

  it('links WebSite publisher to the Organization entity', () => {
    const website = createWebSiteJsonLd('https://arrry.in');
    expect(website.publisher).toEqual({
      '@id': 'https://arrry.in/#organization',
    });
  });
});
