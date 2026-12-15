import { describe, expect, it } from 'vitest';
import { getPublishedProjectBySlug } from '@/content/projects';
import { createPageMetadata } from '@/lib/metadata';
import {
  createBreadcrumbListJsonLd,
  createCollectionPageJsonLd,
  createCreativeWorkJsonLd,
  createWebPageJsonLd,
} from '@/lib/structured-data';

describe('SEO metadata & structured data (Phases A–D)', () => {
  it('supports absoluteTitle without duplicating ARRRY suffix and uses 1200x630 OG default', () => {
    const meta = createPageMetadata({
      title: 'ARRRY | AI & Software Development Company',
      absoluteTitle: true,
      description: 'AI & software studio',
      path: '/',
      baseUrl: 'https://arrry.in',
    });

    expect(meta.title).toEqual({
      absolute: 'ARRRY | AI & Software Development Company',
    });
    expect(meta.openGraph?.title).toBe(
      'ARRRY | AI & Software Development Company',
    );
    const images = meta.openGraph?.images as Array<{
      url: string;
      width?: number;
      height?: number;
    }>;
    expect(images[0]?.url).toBe(
      'https://arrry.in/assets/brand/arrry-og-default.png',
    );
    expect(images[0]?.width).toBe(1200);
    expect(images[0]?.height).toBe(630);
  });

  it('builds valid BreadcrumbList, CollectionPage, AboutPage, ContactPage, and CreativeWork schemas', () => {
    const breadcrumb = createBreadcrumbListJsonLd(
      [
        { name: 'Home', path: '/' },
        { name: 'Services', path: '/services' },
      ],
      'https://arrry.in',
    );
    expect(breadcrumb['@type']).toBe('BreadcrumbList');
    expect(breadcrumb.itemListElement).toHaveLength(2);
    expect(breadcrumb.itemListElement[1]?.item).toBe(
      'https://arrry.in/services',
    );

    const collection = createCollectionPageJsonLd(
      {
        name: 'Services',
        description: 'All services',
        path: '/services',
      },
      'https://arrry.in',
    );
    expect(collection['@type']).toBe('CollectionPage');
    expect(collection.url).toBe('https://arrry.in/services');

    const about = createWebPageJsonLd(
      {
        type: 'AboutPage',
        name: 'About ARRRY',
        description: 'About studio',
        path: '/about',
      },
      'https://arrry.in',
    );
    expect(about['@type']).toBe('AboutPage');

    const contact = createWebPageJsonLd(
      {
        type: 'ContactPage',
        name: 'Contact',
        description: 'Contact studio',
        path: '/contact',
      },
      'https://arrry.in',
    );
    expect(contact['@type']).toBe('ContactPage');

    const project = getPublishedProjectBySlug('arrry-web-platform');
    expect(project).toBeDefined();
    if (project) {
      const workSchema = createCreativeWorkJsonLd(project, 'https://arrry.in');
      expect(workSchema['@type']).toBe('CreativeWork');
      expect(workSchema.url).toBe('https://arrry.in/work/arrry-web-platform');
    }
  });
});
