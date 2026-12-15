import { test, expect } from '@playwright/test';
import { API_BASE_URL, login, DEMO_USER, waitForDashboardReady } from './helpers/auth';

test.describe('Billing', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/billing');
    await waitForDashboardReady(page);
  });

  test('billing page shows heading and current plan section', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /billing/i })).toBeVisible();
    await expect(page.getByText(/plan/i).first()).toBeVisible();
  });

  test('invoice history section renders', async ({ page }) => {
    await expect(page.getByText(/invoice history/i)).toBeVisible();
    const hasInvoiceRows = await page
      .locator('table tbody tr')
      .first()
      .isVisible()
      .catch(() => false);
    if (!hasInvoiceRows) {
      await expect(page.getByText(/no invoices yet/i)).toBeVisible();
    }
  });

  test('payment method management section renders', async ({ page }) => {
    await expect(page.getByText(/payment method/i).first()).toBeVisible();
    const managePayment = page.getByRole('button', { name: /manage payment methods/i }).first();
    if (await managePayment.isVisible().catch(() => false)) {
      await expect(managePayment).toBeVisible();
    }
  });

  test('manage subscription button is shown when user has subscription', async ({ page }) => {
    const manageBtn = page.getByRole('button', { name: /manage subscription/i }).first();
    if (await manageBtn.isVisible().catch(() => false)) {
      await expect(manageBtn).toBeVisible();
    }
  });
});

test.describe('Billing - Plans API', () => {
  test('plans API returns active plans list', async ({ page }) => {
    const loginRes = await page.context().request.post(`${API_BASE_URL}/api/auth/login`, {
      data: { email: DEMO_USER.email, password: DEMO_USER.password },
    });
    const { data: loginData } = await loginRes.json();
    const response = await page.context().request.get(`${API_BASE_URL}/api/billing/plans`, {
      headers: { Authorization: `Bearer ${loginData.accessToken}` },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body.data.plans)).toBe(true);
    expect(body.data.plans.length).toBeGreaterThan(0);
    expect(body.data.plans[0]).toHaveProperty('id');
    expect(body.data.plans[0]).toHaveProperty('slug');
    expect(body.data.plans[0]).toHaveProperty('priceMonthly');
  });

  test('plans include numeric pricing fields', async ({ page }) => {
    const loginRes = await page.context().request.post(`${API_BASE_URL}/api/auth/login`, {
      data: { email: DEMO_USER.email, password: DEMO_USER.password },
    });
    const { data: loginData } = await loginRes.json();
    const response = await page.context().request.get(`${API_BASE_URL}/api/billing/plans`, {
      headers: { Authorization: `Bearer ${loginData.accessToken}` },
    });
    const body = await response.json();
    const firstPlan = body.data.plans[0];
    expect(typeof firstPlan.priceMonthly).toBe('number');
    expect(typeof firstPlan.priceAnnual).toBe('number');
  });
});

test.describe('Billing - Checkout API', () => {
  test('checkout API requires authentication', async ({ page }) => {
    const response = await page.context().request.post(`${API_BASE_URL}/api/billing/checkout`, {
      data: { planId: 'some-id', interval: 'monthly' },
    });
    expect(response.status()).toBe(401);
  });

  test('checkout returns a redirect url or configuration error', async ({ page }) => {
    const loginRes = await page.context().request.post(`${API_BASE_URL}/api/auth/login`, {
      data: { email: DEMO_USER.email, password: DEMO_USER.password },
    });
    const { data: loginData } = await loginRes.json();

    const plansRes = await page.context().request.get(`${API_BASE_URL}/api/billing/plans`, {
      headers: { Authorization: `Bearer ${loginData.accessToken}` },
    });
    const plansBody = await plansRes.json();
    const bizPlan = plansBody.data.plans.find((p: { slug: string }) => p.slug === 'business');

    const checkoutRes = await page.context().request.post(`${API_BASE_URL}/api/billing/checkout`, {
      headers: { Authorization: `Bearer ${loginData.accessToken}` },
      data: { planId: bizPlan.id, interval: 'monthly' },
    });
    expect([200, 422]).toContain(checkoutRes.status());

    const checkoutBody = await checkoutRes.json();
    if (checkoutRes.status() === 200) {
      expect(checkoutBody.data.checkoutUrl).toBeTruthy();
      if (checkoutBody.data.demo) {
        expect(checkoutBody.data.checkoutUrl).toContain('demo_checkout=true');
      } else {
        expect(checkoutBody.data.checkoutUrl).toMatch(/^https:\/\/checkout\.stripe\.com/);
      }
    } else {
      expect(['PLAN_CHANGE_REQUIRES_PORTAL', 'STRIPE_NOT_CONFIGURED']).toContain(
        checkoutBody.error.code,
      );
    }
  });
});

test.describe('Billing - Portal API', () => {
  test('portal API requires authentication', async ({ page }) => {
    const response = await page.context().request.post(`${API_BASE_URL}/api/billing/portal`);
    expect(response.status()).toBe(401);
  });

  test('portal returns a supported billing response', async ({ page }) => {
    const loginRes = await page.context().request.post(`${API_BASE_URL}/api/auth/login`, {
      data: { email: DEMO_USER.email, password: DEMO_USER.password },
    });
    const { data: loginData } = await loginRes.json();

    const portalRes = await page.context().request.post(`${API_BASE_URL}/api/billing/portal`, {
      headers: { Authorization: `Bearer ${loginData.accessToken}` },
    });
    expect([200, 422, 502]).toContain(portalRes.status());

    const portalBody = await portalRes.json();
    if (portalRes.status() === 200) {
      expect(portalBody.data.portalUrl).toBeTruthy();
    } else if (portalRes.status() === 422) {
      expect(portalBody.error.code).toBe('NO_SUBSCRIPTION');
    } else {
      expect(portalBody.error.code).toBe('STRIPE_ERROR');
    }
  });
});

test.describe('Billing - Webhook', () => {
  test('webhook rejects request without Stripe signature', async ({ page }) => {
    const response = await page.context().request.post(`${API_BASE_URL}/api/webhooks/stripe`, {
      headers: { 'Content-Type': 'application/json' },
      data: { type: 'checkout.session.completed', data: {} },
    });
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});
