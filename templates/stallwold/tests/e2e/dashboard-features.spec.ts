import { expect, test } from '@playwright/test';
import { login, loginAsAdmin, waitForDashboardReady } from './helpers/auth';

test.describe('Stallwold Marketplace Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/dashboard');
    await waitForDashboardReady(page);
  });

  test('seller dashboard shows marketplace KPIs', async ({ page }) => {
    await expect(page.getByText(/seller dashboard/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/gross marketplace value/i)).toBeVisible();
    await expect(page.getByText(/open orders/i).first()).toBeVisible();
    await expect(page.getByText(/pending payout/i)).toBeVisible();
  });

  test('catalogue, orders, reviews, and payouts are visible', async ({ page }) => {
    await expect(page.getByText(/incoming orders/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/inventory pressure/i)).toBeVisible();
    await expect(page.getByText(/catalogue/i).first()).toBeVisible();
    await expect(page.getByText(/reviews/i).first()).toBeVisible();
    await expect(page.getByText(/payouts/i).first()).toBeVisible();
  });

  test('seller operation routes load', async ({ page }) => {
    for (const path of ['/products', '/orders', '/payouts', '/reports']) {
      await page.goto(path);
      await waitForDashboardReady(page);
      await expect(page.getByText(/stallwold operations/i)).toBeVisible({ timeout: 10000 });
    }
  });
});

test.describe('Stallwold Admin Marketplace', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/dashboard');
    await waitForDashboardReady(page);
  });

  test('admin-only marketplace routes load', async ({ page }) => {
    for (const path of ['/sellers', '/categories', '/moderation']) {
      await page.goto(path);
      await waitForDashboardReady(page);
      await expect(page.getByText(/stallwold operations/i)).toBeVisible({ timeout: 10000 });
    }
  });
});

test.describe('Public Marketplace Storefront', () => {
  test('storefront shows discovery-led marketplace content', async ({ page }) => {
    await page.goto('/marketplace');
    await expect(page.getByRole('heading', { name: /curated discovery/i })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/editorial product wall/i)).toBeVisible();
    await expect(page.getByText(/verified sellers/i)).toBeVisible();
  });
});
