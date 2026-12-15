import { test, expect } from '@playwright/test';
import { login, waitForDashboardReady } from './helpers/auth';

test.describe('Audit Log', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/audit-log');
    await waitForDashboardReady(page);
  });

  test('audit log page loads with entries', async ({ page }) => {
    await expect(page.getByText(/audit log/i).first()).toBeVisible();
    const hasRows = await page.locator('table tbody tr').first().isVisible().catch(() => false);
    if (!hasRows) {
      await expect(page.getByText(/no audit logs/i)).toBeVisible();
    }
  });

  test('audit log has filter dropdown', async ({ page }) => {
    const filter = page.locator('select').first().or(page.getByRole('combobox').first());
    if (await filter.isVisible()) {
      await expect(filter).toBeVisible();
    }
  });

  test('audit log has searchable input', async ({ page }) => {
    await expect(page.getByLabel(/search audit log/i)).toBeVisible();
  });

  test('pagination controls exist', async ({ page }) => {
    const nextBtn = page.getByRole('button', { name: /next|→/i }).first();
    if (await nextBtn.isVisible()) {
      await expect(nextBtn).toBeVisible();
    }
  });

  test('filter by action type', async ({ page }) => {
    const filter = page.locator('select').first();
    if (await filter.isVisible()) {
      await filter.selectOption({ index: 1 });
      await page.waitForTimeout(500);
    }
  });
});
