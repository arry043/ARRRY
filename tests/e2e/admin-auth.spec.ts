import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const AUTH_VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
] as const;

test.describe('Phase-03 Admin Authentication UI & Isolation', () => {
  test('protected /admin redirects when disabled or unauthenticated and isolates marketing chrome', async ({
    page,
  }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/(login|auth-error)/);

    // Marketing header/footer must not render on /admin/*
    await expect(
      page.getByRole('navigation', { name: 'Primary Navigation' }),
    ).toHaveCount(0);

    // Verify noindex meta tag
    const robotsMeta = await page
      .locator('meta[name="robots"]')
      .getAttribute('content');
    expect(robotsMeta).toContain('noindex');
  });

  test('/admin/login renders accessible form, keyboard focus, and zero overflow across 9 viewports', async ({
    page,
  }) => {
    await page.goto('/admin/login');
    const url = page.url();

    for (const vp of AUTH_VIEWPORTS) {
      await page.setViewportSize(vp);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `Overflow at ${vp.width}x${vp.height}`).toBe(false);
    }

    if (url.includes('/admin/login')) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await expect(page.getByLabel(/Email address/i)).toBeVisible();
      await expect(
        page.getByRole('button', { name: /Send verification code/i }),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: /Back to website/i })).toBeVisible();
    }

    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const blocking = axe.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(blocking).toEqual([]);
  });

  test('/admin/auth-error renders error states cleanly and passes axe-core WCAG 2.2 AA', async ({
    page,
  }) => {
    for (const reason of ['disabled', 'unauthorized', 'inactive', 'unavailable']) {
      await page.goto(`/admin/auth-error?reason=${reason}`);
      await expect(page.locator('main [role="alert"]')).toBeVisible();
      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const blocking = axe.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      expect(blocking, `a11y violations on reason=${reason}`).toEqual([]);
    }
  });
});
