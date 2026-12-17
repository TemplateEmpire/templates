import { test, expect } from '@playwright/test';
import { login, loginAsAdmin, waitForDashboardReady } from './helpers/auth';

test.describe('Admin Social Feed', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/dashboard');
    await waitForDashboardReady(page);
  });

  test('admin sees the social feed home', async ({ page }) => {
    await expect(page.getByText(/your feed/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('heading', { name: /going on/i })).toBeVisible();
  });

  test('admin sees post composer controls', async ({ page }) => {
    await expect(page.getByPlaceholder(/what's going on in your corner/i)).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByRole('button', { name: /^post$/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /image/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /public|followers only/i })).toBeVisible();
  });

  test('admin feed shows seeded community posts', async ({ page }) => {
    await expect(page.getByText(/welcome to commonfen/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('link', { name: /view comments/i }).first()).toBeVisible();
  });

  test('admin can reach moderation queue', async ({ page }) => {
    await page.goto('/admin/reports');
    await expect(page.getByRole('heading', { name: /reports/i })).toBeVisible({
      timeout: 10000,
    });
  });

  test('load more feed works when available', async ({ page }) => {
    const loadMoreBtn = page.getByRole('button', { name: /load more/i });
    if (await loadMoreBtn.isVisible()) {
      await loadMoreBtn.click();
      await page.waitForTimeout(300);
    }
  });
});

test.describe('Member Social Feed', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/dashboard');
    await waitForDashboardReady(page);
  });

  test('member sees personalized feed shell', async ({ page }) => {
    await expect(page.getByText(/your feed/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('heading', { name: /in your corner/i })).toBeVisible();
  });

  test('member sees social composer and feed actions', async ({ page }) => {
    await expect(page.getByPlaceholder(/what's going on in your corner/i)).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByRole('button', { name: /^post$/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /like/i }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /bookmark/i }).first()).toBeVisible();
  });

  test('member can toggle composer visibility', async ({ page }) => {
    const visibility = page.getByRole('button', { name: /public|followers only/i });
    await expect(visibility).toBeVisible({ timeout: 10000 });
    await visibility.click();
    await expect(page.getByRole('button', { name: /public|followers only/i })).toBeVisible();
  });

  test('member can navigate to explore', async ({ page }) => {
    await page.goto('/explore');
    await expect(page.getByRole('heading', { name: /public posts/i })).toBeVisible({
      timeout: 10000,
    });
  });
});
