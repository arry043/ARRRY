import { describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { serviceCategories } from '@/config/services';
import { createPageMetadata } from '@/lib/metadata';

describe('SEO integration (robots, sitemap, metadata)', () => {
  it('robots() allows root, disallows /api/, and references sitemap.xml', () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    expect(rules[0]?.allow).toBe('/');
    expect(rules[0]?.disallow).toContain('/api/');
    expect(config.sitemap).toMatch(/\/sitemap\.xml$/);
  });

  it('sitemap() contains unique URLs for all services and excludes drafts', async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);

    for (const service of serviceCategories) {
      expect(urls.some((u) => u.endsWith(`/services/${service.slug}`))).toBe(
        true,
      );
    }

    expect(urls.some((u) => u.endsWith('/terms-and-conditions'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/privacy-policy'))).toBe(true);
    expect(urls.some((u) => u.includes('client-portal-draft'))).toBe(false);
    expect(urls.some((u) => u.includes('fundamentals-draft'))).toBe(false);
    expect(urls.some((u) => u.includes('reliability-scheduled'))).toBe(false);
  });

  it('createPageMetadata() provides a default Open Graph image', () => {
    const meta = createPageMetadata({
      title: 'About ARRRY',
      description: 'About ARRRY studio',
      path: '/about',
    });

    const images = meta.openGraph?.images;
    expect(Array.isArray(images) ? images.length : 0).toBeGreaterThan(0);
  });
});
