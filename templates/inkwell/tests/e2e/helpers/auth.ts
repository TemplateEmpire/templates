import { type Page, expect } from '@playwright/test';

/** Default demo user credentials (seeded by npm run db:seed) */
export const DEMO_USER = {
  email: 'demo@example.com',
  password: 'Password123!!',
  name: 'Demo User',
};

/** Admin user credentials (seeded by npm run db:seed) */
export const ADMIN_USER = {
  email: 'admin@example.com',
  password: 'Password123!!',
  name: 'Admin',
};

export const API_BASE_URL = process.env.PLAYWRIGHT_API_BASE_URL ?? 'http://127.0.0.1:3001';

const TEST_CONSENT = {
  recorded: true,
  analytics: false,
  marketing: false,
  recordedAt: '2026-01-01T00:00:00.000Z',
  source: 'banner',
};

async function primeCookieConsent(page: Page): Promise<void> {
  await page.addInitScript((consent) => {
    window.localStorage.setItem('cookie-consent-v1', JSON.stringify(consent));
  }, TEST_CONSENT);
}

/** Register a new user account */
export async function register(
  page: Page,
  opts: { email: string; password: string; name: string },
) {
  await primeCookieConsent(page);
  await page.goto('/register');
  await page.getByLabel(/name/i).fill(opts.name);
  await page.getByLabel(/email/i).fill(opts.email);
  await page.getByLabel(/password/i).first().fill(opts.password);
  await page.getByRole('button', { name: /register|sign up|create account/i }).click();
  // Should redirect to dashboard or verification page
  await page.waitForURL(/\/(dashboard|verify)/);
}

/** Log in as the admin user */
export async function loginAsAdmin(page: Page) {
  await login(page, ADMIN_USER.email, ADMIN_USER.password);
}

/** Log in with email and password */
export async function login(page: Page, email?: string, password?: string) {
  const targetEmail = email ?? DEMO_USER.email;
  const targetPassword = password ?? DEMO_USER.password;
  await primeCookieConsent(page);

  // Authenticate through API (cookie-based session) for deterministic e2e setup.
  const response = await page.context().request.post(`${API_BASE_URL}/api/auth/login`, {
    data: { email: targetEmail, password: targetPassword },
  });

  if (!response.ok()) {
    throw new Error(`Login failed: ${response.status()} ${await response.text()}`);
  }

  await page.goto('/dashboard');
  await page.waitForURL(/\/dashboard(?:\/|$)/, { timeout: 15000 });
  await waitForDashboardReady(page);
}

/** Wait for dashboard shell and content to finish initial loading */
export async function waitForDashboardReady(page: Page) {
  await expect(page.locator('main')).toBeVisible({ timeout: 15000 });

  await page.waitForFunction(() => {
    const main = document.querySelector('main');
    if (!main) return false;
    if (main.querySelector('.animate-pulse, [aria-label="Loading"]')) return false;
    return (main.textContent ?? '').trim().length > 0;
  }, { timeout: 15000 });
}

/** Log out from the current session */
export async function logout(page: Page) {
  // Try common logout patterns
  const logoutButton = page.getByRole('button', { name: /log\s*out|sign\s*out/i });
  const logoutLink = page.getByRole('link', { name: /log\s*out|sign\s*out/i });

  if (await logoutButton.isVisible()) {
    await logoutButton.click();
  } else if (await logoutLink.isVisible()) {
    await logoutLink.click();
  } else {
    // Try user menu dropdown first
    const userMenu = page.locator('[data-testid="user-menu"], button:has-text("Demo")');
    if (await userMenu.isVisible()) {
      await userMenu.click();
      await page.getByRole('menuitem', { name: /log\s*out|sign\s*out/i }).click();
    }
  }
  await page.waitForURL(/\/(login|\/?)$/);
}

/** Assert we are on the dashboard (authenticated) */
export async function expectDashboard(page: Page) {
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.locator('body')).not.toContainText('Loading...');
}

/** Assert we are on the login page (unauthenticated) */
export async function expectLoginPage(page: Page) {
  await expect(page).toHaveURL(/\/login/);
}
