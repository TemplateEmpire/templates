import { test, expect } from '@playwright/test';
import { login, waitForDashboardReady } from './helpers/auth';

test.describe('Settings - All 5 Tabs', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('profile tab shows user info', async ({ page }) => {
    await page.goto('/settings?tab=profile');
    await waitForDashboardReady(page);

    await expect(page.getByLabel(/name/i).first()).toBeVisible();
  });

  test('security tab shows password change form', async ({ page }) => {
    await page.goto('/settings?tab=security');
    await waitForDashboardReady(page);

    await expect(page.getByLabel(/current password/i)).toBeVisible();
    await expect(page.getByLabel(/new password/i).first()).toBeVisible();
  });

  test('notifications tab shows preference toggles', async ({ page }) => {
    await page.goto('/settings?tab=notifications');
    await waitForDashboardReady(page);

    const switches = page.locator('button[role="switch"]');
    const switchCount = await switches.count();
    if (switchCount > 0) {
      await expect(switches.first()).toBeVisible();
    } else {
      await expect(page.getByText(/no notification preferences configured/i)).toBeVisible();
    }
  });

  test('integrations tab shows connected accounts', async ({ page }) => {
    await page.goto('/settings');
    await waitForDashboardReady(page);
    await expect(page.getByRole('heading', { name: /settings/i })).toBeVisible({ timeout: 10000 });
    await page.getByRole('tab', { name: /integrations/i }).click();

    // Should show Google and GitHub connection options
    await expect(page.getByText(/google|github/i).first()).toBeVisible();
    // Should show API Keys section
    await expect(page.getByText(/api key/i).first()).toBeVisible();
  });

  test('danger zone tab shows delete account', async ({ page }) => {
    await page.goto('/settings');
    await waitForDashboardReady(page);
    await expect(page.getByRole('heading', { name: /settings/i })).toBeVisible({ timeout: 10000 });
    await page.getByRole('tab', { name: /danger zone/i }).click();

    await expect(page.getByText(/delete.*account|permanently/i).first()).toBeVisible();
    await expect(page.locator('#delete-confirmation')).toBeVisible();
  });
});
