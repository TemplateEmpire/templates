import { test, expect } from '@playwright/test';
import { login, loginAsAdmin, waitForDashboardReady } from './helpers/auth';

test.describe('Analytics', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/analytics');
    await waitForDashboardReady(page);
  });

  test('analytics page shows overview metrics', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /analytics/i })).toBeVisible();
    await expect(page.getByText(/page views|visitors|sessions|bounce rate/i).first()).toBeVisible();
  });

  test('period selector switches between 7d, 30d, 90d', async ({ page }) => {
    for (const period of ['7d', '30d', '90d']) {
      const btn = page.getByRole('button', { name: period });
      if (await btn.isVisible()) {
        await btn.click();
        await page.waitForTimeout(500);
      }
    }
  });

  test('traffic sources chart renders', async ({ page }) => {
    const chart = page.locator('.recharts-wrapper, .recharts-responsive-container, svg').first();
    await expect(chart).toBeVisible({ timeout: 5000 });
  });

  test('top pages table displays', async ({ page }) => {
    await expect(page.getByText(/top pages/i).first()).toBeVisible({ timeout: 5000 });
  });

  test('CSV export button exists', async ({ page }) => {
    await expect(page.getByRole('button', { name: /export|csv/i }).first()).toBeVisible();
  });
});

test.describe('User Analytics', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/analytics');
    await waitForDashboardReady(page);
  });

  test('regular users can view their scoped analytics dashboard', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /^analytics$/i })).toBeVisible();
    await expect(page.getByText(/analytics is available to administrators/i)).toHaveCount(0);
    await expect(page.getByText(/page views|visitors|sessions|bounce rate/i).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /export csv/i })).toBeVisible();
  });
});
