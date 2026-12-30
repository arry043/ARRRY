import { expect, test } from '@playwright/test';

test.describe('ARRRY Resources V2 Public & Admin Guardrails', () => {
  test('public V2 pages and disclosure render cleanly without horizontal overflow', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    for (const path of ['/resources/collections', '/resources/offers', '/disclosure']) {
      const res = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBeLessThan(500);
      await expect(page.locator('main')).toBeVisible();
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(hasOverflow).toBe(false);
    }

    expect(errors).toEqual([]);
  });

  test('unauthenticated visitors are redirected away from all V2 admin routes', async ({ page }) => {
    const protectedRoutes = [
      '/admin/collections',
      '/admin/offers',
      '/admin/earnings',
      '/admin/payouts',
      '/admin/campaigns',
      '/admin/link-health',
      '/admin/settings',
    ];

    for (const route of protectedRoutes) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(
        page.url().includes('/admin/login') || page.url().includes('/admin/auth-error'),
      ).toBe(true);
    }
  });

  test('unauthenticated CSV export and disabled engagement analytics fail closed', async ({ request }) => {
    const exportRes = await request.get('/api/admin/earnings/export');
    expect([401, 403, 307, 503]).toContain(exportRes.status());

    const engRes = await request.post('/api/analytics/engagement', {
      data: {
        eventType: 'collection_view',
        eventId: '11111111-1111-4111-8111-111111111111',
      },
    });
    expect([200, 202]).toContain(engRes.status());
    const body = await engRes.json();
    expect(body.recorded).toBe(false);
  });
});
