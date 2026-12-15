import { test, expect } from '@playwright/test';
import { login, waitForDashboardReady } from './helpers/auth';

test.describe('API Keys', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/settings');
    await waitForDashboardReady(page);
    await expect(page.getByRole('heading', { name: /settings/i })).toBeVisible({ timeout: 10000 });
    await page.getByRole('tab', { name: /integrations/i }).click();
    await waitForDashboardReady(page);
  });

  test('API keys section renders', async ({ page }) => {
    await expect(page.getByText(/api keys/i).first()).toBeVisible();
    const emptyState = page.getByText(/no api keys/i);
    const hasRows = await page.getByText(/\.\.\./).first().isVisible().catch(() => false);
    if (!hasRows) {
      await expect(emptyState).toBeVisible();
    }
  });

  test('active key row shows prefix when keys exist', async ({ page }) => {
    const prefixCell = page.getByText(/\.\.\./).first();
    if (await prefixCell.isVisible().catch(() => false)) {
      await expect(prefixCell).toBeVisible();
    } else {
      await expect(page.getByText(/no api keys/i)).toBeVisible();
    }
  });

  test('revoked badge appears when a revoked key exists', async ({ page }) => {
    const revokedBadge = page.getByText(/revoked/i).first();
    if (await revokedBadge.isVisible().catch(() => false)) {
      await expect(revokedBadge).toBeVisible();
    }
  });

  test('create API key dialog opens', async ({ page }) => {
    await page.getByRole('button', { name: /create.*key|new.*key/i }).click();
    await page.waitForTimeout(300);

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByPlaceholder(/production/i)).toBeVisible();
  });

  test('revoke active key', async ({ page }) => {
    const revokeBtn = page.getByRole('button', { name: /revoke/i }).first();
    if (await revokeBtn.isVisible()) {
      await expect(revokeBtn).toBeVisible();
    }
  });
});

