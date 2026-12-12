import { describe, expect, it } from 'vitest';
import { createPageMetadata } from '@/lib/metadata';

describe('SEO metadata helper', () => {
  it('builds canonical and Open Graph URLs from siteConfig', () => {
    const meta = createPageMetadata({
      title: 'Services',
      description: 'ARRRY engineering services',
      path: '/services',
    });

    expect(meta.title).toBe('Services');
    expect(meta.alternates?.canonical).toBe('http://localhost:3000/services');
    expect(meta.openGraph?.title).toBe('Services | ARRRY');
    expect(meta.robots).toEqual({ index: true, follow: true });
  });

  it('sets noindex when noIndex is true', () => {
    const meta = createPageMetadata({
      title: 'Draft',
      path: '/work/draft',
      noIndex: true,
    });
    expect(meta.robots).toEqual({ index: false, follow: false });
  });
});
