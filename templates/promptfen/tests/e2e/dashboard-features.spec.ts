import { test, expect } from '@playwright/test';
import { login, loginAsAdmin, waitForDashboardReady } from './helpers/auth';

test.describe('Promptfen AI workspace', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/dashboard');
    await waitForDashboardReady(page);
    await dismissCookieBanner(page);
  });

  test('loads the assistant canvas with seeded conversations and controls', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /AI workspace/i })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Review onboarding friction/i)).toBeVisible();
    await expect(page.getByLabel(/model/i)).toBeVisible();
    await expect(page.getByLabel(/prompt library/i)).toBeVisible();
    await expect(page.getByText(/Input/i).first()).toBeVisible();
    await expect(page.getByText(/Cost/i).first()).toBeVisible();
  });

  test('sends a demo-safe streaming message and renders assistant output', async ({ page }) => {
    await page.getByPlaceholder(/Ask Promptfen/i).fill('Draft a release-risk summary for AI Assistant buyer testing.');
    await page.getByRole('button', { name: /^Send$/i }).click();

    await expect(page.getByText(/Promptfen draft/i).first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/release-risk summary|validate the response/i).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /copy/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /export/i })).toBeVisible();
  });

  test('prompt library can prefill the composer', async ({ page }) => {
    await page.getByLabel(/prompt library/i).selectOption('builtin-product-brief');
    await expect(page.getByPlaceholder(/Ask Promptfen/i)).toHaveValue(/product brief/i);
  });

  test('usage dashboard is available from navigation', async ({ page }) => {
    await page.getByRole('link', { name: /^Usage$/i }).click();
    await expect(page).toHaveURL(/\/usage/);
    await expect(page.getByRole('heading', { name: /Tokens, cost, and provider health/i })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Provider mix/i)).toBeVisible();
  });
});

test.describe('Promptfen admin access', () => {
  test('admin also lands on the AI workspace instead of the inherited analytics dashboard', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/dashboard');
    await waitForDashboardReady(page);
    await dismissCookieBanner(page);

    await expect(page.getByRole('heading', { name: /AI workspace/i })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/page views|bounce rate|recent activity/i)).not.toBeVisible();
  });
});

async function dismissCookieBanner(page: import('@playwright/test').Page) {
  const rejectAll = page.getByRole('button', { name: /reject all/i });
  if (await rejectAll.isVisible().catch(() => false)) {
    await rejectAll.click();
  }
}
