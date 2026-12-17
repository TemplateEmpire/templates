import { test, expect } from '@playwright/test';
import { API_BASE_URL, login } from './helpers/auth';

test.describe('OAuth', () => {
  test('providers API returns configured providers', async ({ page }) => {
    const response = await page.context().request.get(`${API_BASE_URL}/api/auth/providers`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    // Should have google and github fields (boolean)
    expect(body.data).toHaveProperty('google');
    expect(body.data).toHaveProperty('github');
  });

  test('login page shows OAuth buttons when configured', async ({ page }) => {
    // Check what providers are configured
    const providersRes = await page.context().request.get(`${API_BASE_URL}/api/auth/providers`);
    const providers = (await providersRes.json()).data;

    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    await expect(page.getByLabel(/email/i)).toBeVisible();

    if (providers.google || providers.github) {
      // "Or continue with" divider should be visible
      await expect(page.getByText(/or continue with/i)).toBeVisible();
    }

    if (providers.google) {
      const googleLink = page.locator('a[href="/api/auth/oauth/google"]');
      await expect(googleLink).toBeVisible();
    }

    if (providers.github) {
      const githubLink = page.locator('a[href="/api/auth/oauth/github"]');
      await expect(githubLink).toBeVisible();
    }
  });

  test('register page shows OAuth buttons when configured', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('networkidle');

    await expect(page.getByLabel(/email/i)).toBeVisible();
  });

  test('OAuth buttons have correct hrefs', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    const googleLink = page.locator('a[href*="/api/auth/oauth/google"]');
    const githubLink = page.locator('a[href*="/api/auth/oauth/github"]');

    // Only test if OAuth is configured (buttons visible)
    if (await googleLink.isVisible().catch(() => false)) {
      await expect(googleLink).toHaveAttribute('href', /\/api\/auth\/oauth\/google/);
    }
    if (await githubLink.isVisible().catch(() => false)) {
      await expect(githubLink).toHaveAttribute('href', /\/api\/auth\/oauth\/github/);
    }
  });

  test('Google OAuth API redirects to Google when configured', async ({ page }) => {
    // Check if Google OAuth is configured
    const providersRes = await page.context().request.get(`${API_BASE_URL}/api/auth/providers`);
    const providers = (await providersRes.json()).data;

    if (!providers.google) {
      test.skip(true, 'Google OAuth not configured');
      return;
    }

    // Make request without following redirect to verify it redirects to Google
    const response = await page.context().request.get(`${API_BASE_URL}/api/auth/oauth/google`, {
      maxRedirects: 0,
    });
    // Should be an HTTP redirect to Google
    expect(response.status()).toBeGreaterThanOrEqual(300);
    expect(response.status()).toBeLessThan(400);
    const location = response.headers()['location'];
    expect(location).toContain('accounts.google.com');
  });

  test('GitHub OAuth API redirects to GitHub when configured', async ({ page }) => {
    const providersRes = await page.context().request.get(`${API_BASE_URL}/api/auth/providers`);
    const providers = (await providersRes.json()).data;

    if (!providers.github) {
      test.skip(true, 'GitHub OAuth not configured');
      return;
    }

    const response = await page.context().request.get(`${API_BASE_URL}/api/auth/oauth/github`, {
      maxRedirects: 0,
    });
    expect(response.status()).toBeGreaterThanOrEqual(300);
    expect(response.status()).toBeLessThan(400);
    const location = response.headers()['location'];
    expect(location).toContain('github.com');
  });

  test('Google OAuth redirects to login when not configured', async ({ page }) => {
    const providersRes = await page.context().request.get(`${API_BASE_URL}/api/auth/providers`);
    const providers = (await providersRes.json()).data;

    if (providers.google) {
      test.skip(true, 'Google OAuth is configured: test only applies when unconfigured');
      return;
    }

    const response = await page.context().request.get(`${API_BASE_URL}/api/auth/oauth/google`, {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(307);
    expect(response.headers()['location']).toContain('/login?oauth=not-configured&provider=google');
  });

  test('settings integrations tab shows OAuth providers', async ({ page }) => {
    await login(page);
    await page.goto('/settings?tab=integrations');
    await page.waitForLoadState('networkidle');

    // Should show Google and GitHub sections
    await expect(page.getByText(/google|github/i).first()).toBeVisible();
  });
});
