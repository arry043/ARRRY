import { expect, test } from '@playwright/test';

const ALL_SERVICE_SLUGS = [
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

test.describe('Critical User Journeys (Phase 12)', () => {
  test('Journey 01 — Homepage Discovery (desktop & mobile)', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Your Idea, Our Code.',
    );

    // Hero visual stage interaction
    const designBtn = page.getByRole('button', { name: /Design/i }).first();
    if (await designBtn.isVisible()) {
      await designBtn.click();
    }

    // Interactive service showcase tab switch
    const webTab = page.getByRole('tab', { name: /Web Experiences/i });
    await webTab.scrollIntoViewIfNeeded();
    await webTab.click();
    await expect(webTab).toHaveAttribute('aria-selected', 'true');

    // FAQ accordion toggle
    const firstFaqBtn = page
      .locator('section')
      .filter({ hasText: 'Frequently Asked Questions' })
      .getByRole('button')
      .first();
    await firstFaqBtn.scrollIntoViewIfNeeded();
    const initialExpanded = await firstFaqBtn.getAttribute('aria-expanded');
    await firstFaqBtn.click();
    const nextExpanded = await firstFaqBtn.getAttribute('aria-expanded');
    expect(nextExpanded).not.toBe(initialExpanded);

    // CTA navigation
    await page.getByRole('link', { name: /Start Your Project/i }).first().click();
    await expect(page).toHaveURL(/\/contact/);

    // Mobile check
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test('Journey 02 — Service Exploration across all 10 service routes', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Open Services mega menu
    const servicesBtn = page
      .getByRole('navigation', { name: 'Primary Navigation' })
      .getByRole('button', { name: 'Services' });
    await servicesBtn.click();
    await expect(servicesBtn).toHaveAttribute('aria-expanded', 'true');

    await page.getByRole('link', { name: /Explore Services/i }).first().click();
    await expect(page).toHaveURL(/\/services$/);

    // Verify all 10 service detail pages render cleanly
    for (const slug of ALL_SERVICE_SLUGS) {
      const res = await page.goto(`/services/${slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }

    // Verify FAQ and Contact CTA on core service
    await page.goto('/services/ai-machine-learning');
    const contactLink = page
      .getByRole('link', { name: /Start.*Project|Discuss|Let's Talk/i })
      .first();
    await expect(contactLink).toBeVisible();
  });

  test('Journey 03 — Portfolio Exploration & Draft Exclusion', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/work');
    await expect(
      page.getByRole('heading', { level: 1 }),
    ).toContainText('Turning Ideas Into Digital Products.');

    // Category filter interaction
    const webAppFilter = page.getByRole('button', { name: 'Web Applications' });
    await webAppFilter.click();
    await expect(webAppFilter).toHaveAttribute('aria-pressed', 'true');

    // Open published project
    await page
      .getByRole('link', { name: /ARRRY Official Web Platform/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/work\/arrry-web-platform$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'ARRRY Official Web Platform',
    );

    // Unpublished project returns 404
    const draftRes = await page.goto('/work/client-portal-draft');
    expect(draftRes?.status()).toBe(404);
  });

  test('Journey 04 — Project Inquiry (validation, mocked success & error states)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/contact?service=ai-machine-learning');

    await expect(page.locator('#contact-service')).toHaveValue(
      'ai-machine-learning',
    );

    // Client-side validation on empty submit
    await page.getByRole('button', { name: /Submit Inquiry/i }).click();
    await expect(page.locator('#contact-name-error')).toBeVisible();

    // Fill valid inquiry
    await page.fill('#contact-name', 'Alex Rivera');
    await page.fill('#contact-email', 'alex@example.com');
    await page.fill(
      '#contact-description',
      'We are evaluating an internal RAG workflow for engineering documentation.',
    );

    // Mock 503 unconfigured -> must NOT show false success
    await page.route('**/api/contact', async (route) => {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: false,
          error: {
            code: 'CONFIGURATION_ERROR',
            message: 'Email delivery is not configured yet.',
          },
        }),
      });
    });
    await page.getByRole('button', { name: /Submit Inquiry/i }).click();
    await expect(
      page.getByText(/Email delivery is not configured yet/i),
    ).toBeVisible();

    // Mock 429 rate-limited
    await page.unroute('**/api/contact');
    await page.route('**/api/contact', async (route) => {
      await route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: false,
          error: {
            code: 'RATE_LIMITED',
            message: 'Too many inquiry attempts.',
          },
        }),
      });
    });
    await page.getByRole('button', { name: /Submit Inquiry/i }).click();
    await expect(page.getByText(/Too many inquiry attempts/i)).toBeVisible();

    // Mock 200 success
    await page.unroute('**/api/contact');
    await page.route('**/api/contact', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            submitted: true,
            referenceId: 'ARQ-2026-000001',
            service: 'ai-machine-learning',
          },
        }),
      });
    });
    await page.getByRole('button', { name: /Submit Inquiry/i }).click();
    await expect(
      page.getByRole('heading', { name: /Thank you, Alex!/i }),
    ).toBeVisible();
    await expect(page.getByText('ARQ-2026-000001')).toBeVisible();
  });

  test('Journey 05 — Mobile Navigation (drawer, accordion, Escape, overflow)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const menuTrigger = page.getByRole('button', {
      name: /Open navigation menu/i,
    });
    await menuTrigger.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    // Expand Services accordion inside mobile drawer
    const servicesToggle = dialog.getByRole('button', { name: /Services/i });
    await servicesToggle.click();
    await expect(servicesToggle).toHaveAttribute('aria-expanded', 'true');

    // Escape closes drawer and restores focus
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(menuTrigger).toBeFocused();

    // Reopen and navigate to /blog
    await menuTrigger.click();
    await dialog.getByRole('link', { name: 'Blog' }).click();
    await expect(page).toHaveURL(/\/blog$/);
    await expect(dialog).toBeHidden();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });

  test('Journey 06 — Interactive Demonstrations (all 5 Phase 06 demos)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    const firstTab = page.getByRole('tab', { name: /AI Solutions/i });
    await firstTab.scrollIntoViewIfNeeded();

    const tabs = [
      'AI Solutions',
      'Web Experiences',
      'Mobile Applications',
      'Business Automation',
      'Custom Software',
    ];

    for (const label of tabs) {
      const tab = page.getByRole('tab', { name: new RegExp(label, 'i') });
      await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(
        page.getByText(/Illustrative Interactive Demo/i).first(),
      ).toBeVisible();
    }

    // Verify Automation Demo execution on /services/automation
    await page.goto('/services/automation');
    const runBtn = page.getByRole('button', { name: /Run Workflow/i });
    await runBtn.scrollIntoViewIfNeeded();
    await runBtn.click();
    await expect(page.getByRole('button', { name: /Reset/i })).toBeVisible();
  });

  test('Journey 07 — Blog Reading, Filtering & Draft Exclusion', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/blog');

    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Insights, Ideas & Engineering.',
    );

    // Filter by category
    const aiBtn = page.getByRole('button', { name: 'Artificial Intelligence' });
    await aiBtn.click();
    await expect(aiBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page.getByText('Practical Applications of AI in Software Products'),
    ).toBeVisible();

    // Reset filters
    await page.getByRole('button', { name: 'Reset filters' }).click();

    // Search
    await page.fill('#blog-search', 'API Design');
    await expect(
      page.getByText('API Design & Backend Engineering Principles'),
    ).toBeVisible();

    // Open article
    await page
      .getByRole('link', {
        name: /API Design & Backend Engineering Principles/i,
      })
      .first()
      .click();
    await expect(page).toHaveURL(/\/blog\/api-design-and-backend-engineering$/);
    await expect(
      page.getByRole('navigation', { name: 'Table of contents' }),
    ).toBeVisible();

    // Draft & future-scheduled return 404
    const draftRes = await page.goto(
      '/blog/cloud-deployment-fundamentals-draft',
    );
    expect(draftRes?.status()).toBe(404);

    const scheduledRes = await page.goto(
      '/blog/workflow-automation-reliability-scheduled',
    );
    expect(scheduledRes?.status()).toBe(404);
  });
});
