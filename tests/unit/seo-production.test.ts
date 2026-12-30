import { describe, expect, it, vi } from 'vitest';
import { getPublicEnv } from '@/lib/env';
import { createPageMetadata, normalizeCanonicalPath } from '@/lib/metadata';

describe('Production SEO & environment URL resolution (Phase 13.2)', () => {
  it('normalizes trailing slashes in NEXT_PUBLIC_SITE_URL', () => {
    const env = getPublicEnv({
      NEXT_PUBLIC_SITE_URL: 'https://arrry.in///',
    });
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('https://arrry.in');
  });

  it('falls back to https://arrry.in on Vercel production when NEXT_PUBLIC_SITE_URL is unset', () => {
    const env = getPublicEnv({
      VERCEL_ENV: 'production',
      VERCEL_PROJECT_PRODUCTION_URL: 'arrry.in',
    });
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('https://arrry.in');
  });

  it('uses VERCEL_URL on Vercel preview deployments', () => {
    const env = getPublicEnv({
      VERCEL_ENV: 'preview',
      VERCEL_URL: 'arrry-git-dev.vercel.app',
    });
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('https://arrry-git-dev.vercel.app');
  });

  it('defaults to http://localhost:3000 in local development', () => {
    const env = getPublicEnv({});
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('http://localhost:3000');
  });

  it('throws on malformed NEXT_PUBLIC_SITE_URL', () => {
    expect(() =>
      getPublicEnv({ NEXT_PUBLIC_SITE_URL: 'not-a-valid-url' }),
    ).toThrow(/Invalid public environment configuration/);
  });

  it('normalizes canonical paths and generates production URLs', () => {
    expect(normalizeCanonicalPath('/services/')).toBe('/services');
    expect(normalizeCanonicalPath('/')).toBe('/');

    const meta = createPageMetadata({
      title: 'Services',
      description: 'ARRRY engineering services',
      path: '/services/',
      baseUrl: 'https://arrry.in',
    });

    expect(meta.alternates?.canonical).toBe('https://arrry.in/services');
    expect(meta.openGraph?.url).toBe('https://arrry.in/services');
  });

  it('generates production sitemap and robots URLs when NEXT_PUBLIC_SITE_URL=https://arrry.in', async () => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://arrry.in');
    const { default: prodSitemap } = await import('@/app/sitemap');
    const { default: prodRobots } = await import('@/app/robots');

    const entries = await prodSitemap();
    expect(entries.length).toBeGreaterThan(10);
    expect(entries.every((e) => e.url.startsWith('https://arrry.in'))).toBe(
      true,
    );

    const robotsConfig = prodRobots();
    expect(robotsConfig.sitemap).toBe('https://arrry.in/sitemap.xml');
    vi.unstubAllEnvs();
    vi.resetModules();
  });
});
