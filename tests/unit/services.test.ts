import { describe, expect, it } from 'vitest';
import {
  getRelatedServices,
  getServiceBySlug,
  getServiceRoute,
  isServiceSlug,
  serviceCategories,
  serviceSlugs,
} from '@/config/services';
import {
  getAllServicePages,
  getServiceMetadata,
  getServicePageData,
  getServiceStructuredData,
  servicesOverviewContent,
} from '@/content/services';

const expectedSlugs = [
  'ai-machine-learning',
  'web-development',
  'mobile-app-development',
  'custom-software',
  'ui-ux-design',
  'cloud-devops',
  'backend-api-engineering',
  'automation',
  'cybersecurity-qa',
  'maintenance-support',
] as const;

describe('Service categories config', () => {
  it('defines all ten approved service categories with unique slugs and routes', () => {
    expect(serviceCategories).toHaveLength(10);
    expect(serviceSlugs).toEqual(expectedSlugs);

    const slugs = new Set(serviceCategories.map((s) => s.slug));
    expect(slugs.size).toBe(10);

    for (const service of serviceCategories) {
      expect(service.route).toBe(`/services/${service.slug}`);
      expect(getServiceRoute(service.slug)).toBe(service.route);
      expect(isServiceSlug(service.slug)).toBe(true);
    }
  });

  it('marks AI & Machine Learning as the core service', () => {
    const ai = getServiceBySlug('ai-machine-learning');
    expect(ai).toBeDefined();
    expect(ai?.isCore).toBe(true);
  });

  it('returns undefined and false for unknown service slugs', () => {
    expect(getServiceBySlug('non-existent-service')).toBeUndefined();
    expect(isServiceSlug('non-existent-service')).toBe(false);
  });
});

describe('Service detail content & metadata', () => {
  it('provides unique hero headlines, SEO titles, and descriptions for all 10 services', () => {
    const pages = getAllServicePages();
    expect(pages).toHaveLength(10);

    const headlines = new Set(pages.map((p) => p.heroHeadline));
    const seoTitles = new Set(pages.map((p) => p.seoTitle));
    const seoDescriptions = new Set(pages.map((p) => p.seoDescription));

    expect(headlines.size).toBe(10);
    expect(seoTitles.size).toBe(10);
    expect(seoDescriptions.size).toBe(10);
  });

  it('includes valid subservices, capabilities, deliverables, technologies, use cases, process, and FAQs for every service', () => {
    for (const slug of expectedSlugs) {
      const page = getServicePageData(slug);
      expect(page.subservices.length).toBeGreaterThanOrEqual(5);
      expect(page.capabilities.length).toBeGreaterThanOrEqual(5);
      expect(page.deliverables.length).toBeGreaterThanOrEqual(4);
      expect(page.technologies.length).toBeGreaterThanOrEqual(2);
      expect(page.useCases.length).toBeGreaterThanOrEqual(3);
      expect(page.process.length).toBeGreaterThanOrEqual(5);
      expect(page.faq.length).toBeGreaterThanOrEqual(4);

      const faqIds = new Set(page.faq.map((q) => q.id));
      expect(faqIds.size).toBe(page.faq.length);
    }
  });

  it('resolves valid non-circular related services for every service', () => {
    for (const slug of expectedSlugs) {
      const related = getRelatedServices(slug);
      expect(related.length).toBeGreaterThanOrEqual(3);
      expect(related.some((item) => item.slug === slug)).toBe(false);
    }
  });

  it('covers all ten services in the overview decision guide', () => {
    const guideSlugs = new Set(
      servicesOverviewContent.decisionGuide.map((item) => item.slug),
    );
    expect(guideSlugs.size).toBe(10);
    for (const slug of expectedSlugs) {
      expect(guideSlugs.has(slug)).toBe(true);
    }
  });
});

describe('Service SEO metadata & structured data', () => {
  it('generates canonical metadata for valid slugs and empty metadata for invalid slugs', () => {
    const validMeta = getServiceMetadata('web-development');
    expect(validMeta.title).toBe('Custom Web & Next.js Development Services');
    expect(validMeta.alternates?.canonical).toBe(
      'http://localhost:3000/services/web-development',
    );

    const invalidMeta = getServiceMetadata('does-not-exist');
    expect(invalidMeta).toEqual({});
  });

  it('builds verified Service JSON-LD structured data without fabricated fields', () => {
    const schema = getServiceStructuredData('ai-machine-learning');
    expect(schema['@type']).toBe('Service');
    expect(schema.name).toBe('AI & Machine Learning');
    expect(schema.url).toBe('http://localhost:3000/services/ai-machine-learning');
    expect(schema.provider).toEqual({
      '@type': 'Organization',
      '@id': 'http://localhost:3000/#organization',
      name: 'ARRRY',
      url: 'http://localhost:3000',
      sameAs: ['https://github.com/arry043'],
    });
  });
});
