import { test, expect } from '@playwright/test';
import { API_BASE_URL, DEMO_USER, login, expectDashboard, expectLoginPage } from './helpers/auth';

test.describe('Authentication Flows', () => {
  test('login page loads', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /log\s*in|sign\s*in/i })).toBeVisible();
  });

  test('login with demo credentials', async ({ page }) => {
    await login(page);
    await expectDashboard(page);
  });

  test('login with wrong password shows error', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill(DEMO_USER.email);
    await page.getByLabel(/password/i).fill('WrongPassword123!!');
    await page.getByRole('button', { name: /log\s*in|sign\s*in/i }).click();
    await expect(page.locator('text=/invalid|incorrect|failed/i')).toBeVisible({ timeout: 5000 });
  });

  test('dashboard redirects to login when unauthenticated', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForURL(/\/login/);
    await expectLoginPage(page);
  });

  test('login page has forgot password link', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    const forgotLink = page.getByRole('link', { name: /forgot password/i });
    await expect(forgotLink).toBeVisible();
    await expect(forgotLink).toHaveAttribute('href', '/forgot-password');
  });
});

test.describe('Forgot Password Flow', () => {
  test('forgot password page loads', async ({ page }) => {
    await page.goto('/forgot-password');
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /send reset link/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /back to sign in/i })).toBeVisible();
  });

  test('submit forgot password shows confirmation', async ({ page }) => {
    await page.goto('/forgot-password');
    await page.getByLabel(/email/i).fill(DEMO_USER.email);
    await page.getByRole('button', { name: /send reset link/i }).click();
    await expect(page.getByRole('heading', { name: /check your email/i })).toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('link', { name: /back to sign in/i })).toBeVisible();
  });

  test('forgot password returns 200 for unknown email', async ({ page }) => {
    const response = await page.context().request.post(`${API_BASE_URL}/api/auth/forgot-password`, {
      data: { email: 'nonexistent@example.com' },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.data.message).toMatch(/if an account exists/i);
  });
});

test.describe('Reset Password Flow', () => {
  test('reset password page with no token shows invalid link', async ({ page }) => {
    await page.goto('/reset-password');
    await expect(page.getByText(/invalid link/i)).toBeVisible();
    await expect(page.getByRole('link', { name: /request a new link/i })).toBeVisible();
  });

  test('reset password page with token shows password form', async ({ page }) => {
    await page.goto('/reset-password?token=fake-token-123');
    await expect(page.getByLabel(/new password/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /reset password/i })).toBeVisible();
  });

  test('reset password API rejects invalid token', async ({ page }) => {
    const response = await page.context().request.post(`${API_BASE_URL}/api/auth/reset-password`, {
      data: { token: 'invalid-token', password: 'NewPassword123!!' },
    });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error.code).toBe('INVALID_TOKEN');
  });
});

test.describe('Invite Acceptance Flow', () => {
  test('accept invite page with no token shows invalid link', async ({ page }) => {
    await page.goto('/accept-invite');
    await expect(page.getByText(/invalid invitation link/i)).toBeVisible();
  });

  test('accept invite API rejects invalid token', async ({ page }) => {
    const response = await page.context().request.post(`${API_BASE_URL}/api/auth/invite/accept`, {
      data: { token: 'invalid-token', password: 'NewPassword123!!' },
    });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error.code).toBe('INVALID_TOKEN');
  });
});

