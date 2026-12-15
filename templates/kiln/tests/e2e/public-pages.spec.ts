import { expect, test } from '@playwright/test';
import { visitAndAssertLoaded } from './helpers/navigation';

const publicRoutes = ['/', '/pricing', '/privacy', '/terms'] as const;

test.describe('Public Pages - No Auth Required', () => {
  test('home page loads', async ({ page }) => {
    await visitAndAssertLoaded(page, '/');
  });

  test('login page loads', async ({ page }) => {
    await visitAndAssertLoaded(page, '/login');
  });

  test('register page loads', async ({ page }) => {
    await visitAndAssertLoaded(page, '/register');
  });

  test('forgot password page loads', async ({ page }) => {
    await visitAndAssertLoaded(page, '/forgot-password');
  });

  test('public pages do not ship placeholder anchors', async ({ page }) => {
    for (const route of publicRoutes) {
      await visitAndAssertLoaded(page, route);
      const placeholderAnchors = await page.locator('a[href="#"]').count();
      expect(placeholderAnchors, `${route} contains href="#" links`).toBe(0);
    }
  });

  test('landing exposes mobile primary CTA above the fold', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await visitAndAssertLoaded(page, '/');

    await expect(page.getByRole('link', { name: 'Start', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Start Building' }).first()).toBeVisible();
  });

  test('pricing toggle switches monthly and annual pricing', async ({ page }) => {
    await visitAndAssertLoaded(page, '/pricing');

    const proColumn = page.locator('th').filter({ hasText: 'Pro' });
    await expect(proColumn).toContainText('$19');
    await expect(proColumn).toContainText('/mo');

    await page.getByRole('tab', { name: 'Annual' }).click();
    await expect(proColumn).toContainText('$190');
    await expect(proColumn).toContainText('/yr');
    await expect(proColumn).toContainText('Two months free');
  });
});
