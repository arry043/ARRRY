import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const REPRESENTATIVE_ROUTES = [
  '/',
  '/services',
  '/services/ai-machine-learning',
  '/work',
  '/work/arrry-web-platform',
  '/about',
  '/process',
  '/contact',
  '/blog',
  '/blog/modern-web-application-architecture',
  '/privacy-policy',
  '/terms-and-conditions',
] as const;

const RESPONSIVE_VIEWPORTS = [
  320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920,
] as const;

test.describe('Phase 11 — SEO, Accessibility, Responsive & Lab Performance', () => {
  test('SEO metadata, canonicals, OG tags, H1 hierarchy, sitemap & robots', async ({
    page,
    request,
  }) => {
    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();

    for (const route of REPRESENTATIVE_ROUTES) {
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);

      const seo = await page.evaluate(() => {
        const title = document.title.trim();
        const description =
          document
            .querySelector('meta[name="description"]')
            ?.getAttribute('content')
            ?.trim() ?? '';
        const canonical =
          document.querySelector('link[rel="canonical"]')?.getAttribute('href') ??
          '';
        const ogTitle =
          document
            .querySelector('meta[property="og:title"]')
            ?.getAttribute('content') ?? '';
        const ogImage =
          document
            .querySelector('meta[property="og:image"]')
            ?.getAttribute('content') ?? '';
        const ogType =
          document
            .querySelector('meta[property="og:type"]')
            ?.getAttribute('content') ?? '';
        const h1Count = document.querySelectorAll('h1').length;

        return {
          title,
          description,
          canonical,
          ogTitle,
          ogImage,
          ogType,
          h1Count,
        };
      });

      expect(seo.title.length, `Missing title on ${route}`).toBeGreaterThan(5);
      expect(
        seo.description.length,
        `Missing description on ${route}`,
      ).toBeGreaterThan(15);
      expect(seo.canonical, `Invalid canonical on ${route}`).toContain(route);
      expect(seo.ogTitle.length, `Missing og:title on ${route}`).toBeGreaterThan(
        0,
      );
      expect(seo.ogImage.length, `Missing og:image on ${route}`).toBeGreaterThan(
        0,
      );
      expect(seo.h1Count, `Expected 1 H1 on ${route}`).toBe(1);

      expect(seenTitles.has(seo.title), `Duplicate title on ${route}`).toBe(
        false,
      );
      seenTitles.add(seo.title);

      expect(
        seenDescriptions.has(seo.description),
        `Duplicate description on ${route}`,
      ).toBe(false);
      seenDescriptions.add(seo.description);
    }

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('/services/ai-machine-learning');
    expect(sitemapText).toContain('/work/arrry-web-platform');
    expect(sitemapText).toContain('/blog/modern-web-application-architecture');
    expect(sitemapText).not.toContain('client-portal-draft');
    expect(sitemapText).not.toContain('cloud-deployment-fundamentals-draft');
    expect(sitemapText).not.toContain(
      'workflow-automation-reliability-scheduled',
    );

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain('Disallow: /api/');
    expect(robotsText).toContain('sitemap.xml');
  });

  test('axe-core WCAG 2.2 AA audit across all 12 representative routes', async ({
    page,
  }) => {
    for (const route of REPRESENTATIVE_ROUTES) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();

      const blocking = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );

      if (results.violations.length > 0) {
        console.log(
          `[axe ${route}] violations:`,
          results.violations.map((v) => `${v.impact}:${v.id}(${v.nodes.length})`),
        );
      }

      expect(
        blocking,
        `Critical/serious axe violations on ${route}: ${JSON.stringify(
          blocking.map((v) => ({ id: v.id, impact: v.impact, help: v.help })),
        )}`,
      ).toEqual([]);
    }
  });

  // Give each route its own timeout and report failures by URL.
  for (const route of REPRESENTATIVE_ROUTES) {
    test(`Responsive layout & image integrity across 320px–1920px on ${route}`, async ({ page }) => {
      await page.goto(route);
      for (const width of RESPONSIVE_VIEWPORTS) {
        await page.setViewportSize({ width, height: 900 });
        // Scrolling past a lazy image can leave it pending indefinitely in WebKit.
        // Exercise the full page, then request any deferred images for this integrity check.
        await page.evaluate(() => {
          window.scrollTo(0, document.body.scrollHeight);
          for (const img of document.images) {
            if (!img.complete && img.loading === 'lazy') img.loading = 'eager';
          }
        });
        await expect.poll(
          () => page.evaluate(() => Array.from(document.images)
            .filter((img) => !img.complete)
            .map((img) => img.currentSrc || img.src)),
          { timeout: 5000, message: `Pending images on ${route} at ${width}px` },
        ).toEqual([]);

        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          brokenImgs: Array.from(document.images).filter(
            (img) => !img.complete || img.naturalWidth === 0,
          ).length,
        }));

        expect(
          metrics.scrollWidth,
          `Overflow on ${route} at ${width}px`,
        ).toBeLessThanOrEqual(metrics.innerWidth);
        expect(
          metrics.brokenImgs,
          `Broken images on ${route} at ${width}px`,
        ).toBe(0);
      }
    });
  }

  test('Lab performance timings (TTFB, FCP, CLS) on representative routes', async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== 'chromium',
      'layout-shift PerformanceObserver is Chromium-only',
    );
    const perfRoutes = [
      '/',
      '/services',
      '/services/ai-machine-learning',
      '/work',
      '/contact',
      '/blog',
      '/blog/modern-web-application-architecture',
    ];

    const report: Array<{
      route: string;
      ttfbMs: number;
      fcpMs: number | null;
      cls: number;
    }> = [];

    for (const route of perfRoutes) {
      await page.addInitScript(() => {
        (window as unknown as { __clsValue: number; __clsSources: string[] }).__clsValue = 0;
        (window as unknown as { __clsValue: number; __clsSources: string[] }).__clsSources = [];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const layoutShift = entry as PerformanceEntry & {
              hadRecentInput?: boolean;
              value?: number;
              sources?: Array<{ node?: Element }>;
            };
            if (!layoutShift.hadRecentInput && layoutShift.value) {
              const win = window as unknown as { __clsValue: number; __clsSources: string[] };
              win.__clsValue += layoutShift.value;
              const nodes = (layoutShift.sources ?? [])
                .map((s) => {
                  const src = s as { node?: Element; previousRect?: DOMRectReadOnly; currentRect?: DOMRectReadOnly };
                  return `${src.node?.tagName}(prevY=${Math.round(src.previousRect?.y ?? 0)}->currY=${Math.round(src.currentRect?.y ?? 0)})`;
                })
                .join(', ');
              win.__clsSources.push(`${layoutShift.value.toFixed(4)} -> [${nodes}]`);
            }
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });

      await page.goto(route, { waitUntil: 'load' });
      await page.waitForTimeout(300);

      const metrics = await page.evaluate(() => {
        const nav = performance.getEntriesByType(
          'navigation',
        )[0] as PerformanceNavigationTiming;
        const paint = performance
          .getEntriesByType('paint')
          .find((p) => p.name === 'first-contentful-paint');
        const win = window as unknown as { __clsValue: number; __clsSources: string[] };
        return {
          ttfbMs: Math.round(nav ? nav.responseStart - nav.requestStart : 0),
          fcpMs: paint ? Math.round(paint.startTime) : null,
          cls: Number((win.__clsValue ?? 0).toFixed(4)),
          clsSources: win.__clsSources ?? [],
        };
      });

      report.push({ route, ...metrics });
      expect(
        metrics.cls,
        `CLS > 0.1 on ${route}: ${metrics.clsSources.join(' | ')}`,
      ).toBeLessThanOrEqual(0.1);
    }

    console.log('LAB_PERF_REPORT:', JSON.stringify(report));
  });

  test('Cross-browser navigation timing & 200% zoom reflow check', async ({
    page,
  }) => {
    const routes = ['/', '/resources', '/disclosure', '/admin/login'];
    for (const route of routes) {
      await page.setViewportSize({ width: 640, height: 360 });
      await page.goto(route, { waitUntil: 'load' });
      const overflow640 = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow640, `200% desktop zoom reflow overflow on ${route}`).toBe(false);

      await page.setViewportSize({ width: 320, height: 568 });
      const overflow320 = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow320, `320px narrow reflow overflow on ${route}`).toBe(false);

      const ttfb = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        return nav ? Math.round(nav.responseStart - nav.requestStart) : 0;
      });
      expect(ttfb).toBeGreaterThanOrEqual(0);
    }
  });
});
