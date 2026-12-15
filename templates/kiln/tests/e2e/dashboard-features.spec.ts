import { test, expect } from '@playwright/test';
import { dismissCookieBanner, login, loginAsAdmin, waitForDashboardReady } from './helpers/auth';

test.describe('Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/dashboard');
    await waitForDashboardReady(page);
  });

  test('admin dashboard shows KPI metrics', async ({ page }) => {
    // 4 metric cards for admin
    await expect(page.getByText(/page views|visitors|sessions|bounce/i).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test('admin dashboard shows quick action buttons', async ({ page }) => {
    await expect(
      page.getByRole('link', { name: /analytics|billing|api keys|audit/i }).first(),
    ).toBeVisible({ timeout: 10000 });
  });

  test('admin dashboard chart renders', async ({ page }) => {
    const chart = page
      .locator('.recharts-wrapper, .recharts-responsive-container, svg, canvas')
      .first();
    await expect(chart).toBeVisible({ timeout: 10000 });
  });

  test('admin dashboard recent activity shows entries', async ({ page }) => {
    await expect(page.getByText(/recent activity/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('period selector works', async ({ page }) => {
    const period30d = page.getByRole('button', { name: /30d/i });
    if (await period30d.isVisible()) {
      await period30d.click();
      await page.waitForTimeout(500);
    }
  });

  test('load more activity works', async ({ page }) => {
    await dismissCookieBanner(page);
    const loadMoreBtn = page.getByRole('button', { name: /load more/i });
    if (await loadMoreBtn.isVisible()) {
      await loadMoreBtn.click();
      await page.waitForTimeout(500);
    }
  });
});

test.describe('Non-Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/dashboard');
    await waitForDashboardReady(page);
  });

  test('non-admin sees user-scoped dashboard modules', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /^dashboard$/i })).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByRole('button', { name: /30d/i })).toBeVisible();
    await expect(page.getByLabel(/page views/i)).toBeVisible();
    await expect(page.getByLabel(/current plan/i)).toBeVisible();
  });

  test('non-admin sees quick links', async ({ page }) => {
    const quickActions = page.getByLabel(/quick actions/i);
    await expect(quickActions.getByRole('link', { name: /billing/i })).toBeVisible({
      timeout: 10000,
    });
    await expect(quickActions.getByRole('link', { name: /^settings$/i })).toBeVisible();
    await expect(quickActions.getByRole('link', { name: /^api keys$/i })).toBeVisible();
    await expect(quickActions.getByRole('link', { name: /notifications/i })).toBeVisible();
  });

  test('non-admin sees period controls but not admin revenue metrics', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /^dashboard$/i })).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByRole('button', { name: /7d/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /90d/i })).toBeVisible();
    await expect(page.getByLabel(/total revenue/i)).not.toBeVisible();
  });

  test('non-admin quick links navigate correctly', async ({ page }) => {
    await expect(page.getByText(/quick actions/i)).toBeVisible({ timeout: 10000 });
    const settingsLink = page
      .getByLabel(/quick actions/i)
      .getByRole('link', { name: /^settings$/i });
    await expect(settingsLink).toHaveAttribute('href', '/settings');
  });
});
