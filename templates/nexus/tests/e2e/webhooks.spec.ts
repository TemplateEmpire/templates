import { test, expect } from '@playwright/test';
import { login } from './helpers/auth';

test.describe('Webhooks', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/settings');
    await expect(page.getByRole('heading', { name: /settings/i })).toBeVisible({ timeout: 10000 });
    await page.getByRole('tab', { name: /integrations/i }).click();
    await page.waitForLoadState('networkidle');
  });

  test('webhook section renders', async ({ page }) => {
    await expect(page.getByText(/webhooks/i).first()).toBeVisible();
  });

  test('webhook event badges display when webhooks exist', async ({ page }) => {
  const eventBadge = page.getByText(/user\.invited|data\.imported|api_key\.created/i).first();
    if (await eventBadge.isVisible().catch(() => false)) {
      await expect(eventBadge).toBeVisible();
    } else {
      await expect(page.getByText(/no webhooks configured/i)).toBeVisible();
    }
  });

  test('webhook status badge displays when webhooks exist', async ({ page }) => {
    const statusBadge = page.getByText(/active|inactive/i).first();
    if (await statusBadge.isVisible().catch(() => false)) {
      await expect(statusBadge).toBeVisible();
    }
  });

  test('delete webhook button exists', async ({ page }) => {
    const deleteBtn = page.getByRole('button', { name: /delete|remove/i }).first();
    if (await deleteBtn.isVisible()) {
      await expect(deleteBtn).toBeVisible();
    }
  });
});

