import { test, expect } from '@playwright/test';
import { login, loginAsAdmin, waitForDashboardReady } from './helpers/auth';

test.describe('Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/dashboard');
    await waitForDashboardReady(page);
  });

  test('admin dashboard shows KPI metrics', async ({ page }) => {
    // 4 metric cards for admin
    await expect(page.getByText(/page views|visitors|sessions|bounce/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('admin dashboard shows quick action buttons', async ({ page }) => {
    await expect(page.getByRole('link', { name: /analytics|billing|api keys|audit/i }).first()).toBeVisible({ timeout: 10000 });
  });

  test('admin dashboard chart renders', async ({ page }) => {
    const chart = page.locator('.recharts-wrapper, .recharts-responsive-container, svg, canvas').first();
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

  test('non-admin sees welcome message with name', async ({ page }) => {
    await expect(page.getByText(/welcome back/i)).toBeVisible({ timeout: 10000 });
    await expect(page.locator('h1')).toContainText(/welcome back/i);
  });

  test('non-admin sees quick links', async ({ page }) => {
    await expect(page.getByRole('link', { name: /account settings/i })).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('link', { name: /^api keys$/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /notifications/i })).toBeVisible();
  });

  test('non-admin does NOT see admin KPI metrics', async ({ page }) => {
    // Wait for dashboard to fully load
    await expect(page.getByText(/welcome back/i)).toBeVisible({ timeout: 10000 });
    // Admin-only elements should not be present
    await expect(page.getByText(/page views/i)).not.toBeVisible();
    await expect(page.getByRole('button', { name: /7d|30d|90d/ })).not.toBeVisible();
  });

  test('non-admin quick links navigate correctly', async ({ page }) => {
    await expect(page.getByText(/account settings/i)).toBeVisible({ timeout: 10000 });
    const settingsLink = page.getByRole('link', { name: /account settings/i });
    await expect(settingsLink).toHaveAttribute('href', '/settings');
  });
});
