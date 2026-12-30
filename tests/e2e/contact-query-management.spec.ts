import { expect, test } from '@playwright/test';

test.describe('Contact Form & Protected Query Routes', () => {
  test('renders contact form with optional phone selector and validates required fields', async ({
    page,
  }) => {
    await page.goto('/contact');
    await expect(page.getByRole('heading', { name: /Let's Talk About Your Project/i })).toBeVisible();

    const phoneCountry = page.getByLabel('Country calling code');
    await expect(phoneCountry).toHaveValue('IN');

    // Submit empty form to verify validation errors
    await page.getByRole('button', { name: /Submit Inquiry/i }).click();
    await expect(page.getByText(/Please review the highlighted fields before submitting/i)).toBeVisible();
    await expect(page.locator('#contact-name-error')).toBeVisible();
    await expect(page.locator('#contact-email-error')).toBeVisible();
    await expect(page.locator('#contact-description-error')).toBeVisible();
  });

  test('contact form has zero horizontal overflow on mobile 375x812', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/contact');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });

  test('unauthenticated access to /admin/queries and /admin/queries/follow-ups redirects safely', async ({
    page,
  }) => {
    await page.goto('/admin/queries');
    await expect(page).toHaveURL(/\/admin\/(login|auth-error)/);

    await page.goto('/admin/queries/follow-ups');
    await expect(page).toHaveURL(/\/admin\/(login|auth-error)/);
  });
});
