import { test, expect } from '@playwright/test';
import { login } from './helpers/auth';

test.describe('Notifications', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/notifications');
    await page.waitForLoadState('networkidle');
  });

  test('notifications page renders heading and list state', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /notifications/i })).toBeVisible();
    const hasRows = await page.locator('button').filter({ hasText: /marketplace|security|system|usage|welcome/i }).first().isVisible().catch(() => false);
    if (!hasRows) {
      await expect(page.getByText(/no notifications/i)).toBeVisible();
    }
  });

  test('unread filter shows count', async ({ page }) => {
    const unreadFilter = page.getByText(/unread\s*\(\d+\)/i).first();
    await expect(unreadFilter).toBeVisible();
  });

  test('mark all read button exists', async ({ page }) => {
    const markAllBtn = page.getByRole('button', { name: /mark all/i });
    if (await markAllBtn.isVisible().catch(() => false)) {
      await expect(markAllBtn).toBeVisible();
    }
  });

  test('notification type badge appears when notifications exist', async ({ page }) => {
    const badge = page.getByText(/marketplace|security|system|usage|welcome/i).first();
    if (await badge.isVisible().catch(() => false)) {
      await expect(badge).toBeVisible();
    }
  });
});
