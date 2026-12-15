import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schemaMod = await import('@/lib/db/schema');

  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });

  return { db: testDb };
});

import { db } from '@/lib/db';
import {
  createCheckoutSession,
  createPortalSession,
  getPaymentMethod,
  handleWebhookEvent,
} from '@/services/billing.service';

type MockStripeResponse = {
  ok: boolean;
  status?: number;
  json: () => Promise<unknown>;
};

function stripePriceResponse(
  amount: number,
  interval: 'month' | 'year',
  active = true,
  currency = 'usd',
  intervalCount = 1,
): MockStripeResponse {
  return {
    ok: true,
    json: async () => ({
      active,
      unit_amount: amount,
      currency,
      recurring: { interval, interval_count: intervalCount },
    }),
  };
}

function stripeCheckoutResponse(
  url = 'https://checkout.stripe.com/test-session',
): MockStripeResponse {
  return {
    ok: true,
    json: async () => ({ url }),
  };
}

describe('billing service additional coverage', () => {
  beforeEach(async () => {
    await db.delete(schema.invoices);
    await db.delete(schema.subscriptions);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.plans);
    await db.delete(schema.users);

    delete process.env.STRIPE_SECRET_KEY;
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
    delete process.env.STRIPE_PRICE_ID_PRO_MONTHLY;
    delete process.env.STRIPE_PRICE_ID_PRO_ANNUAL;
    delete process.env.STRIPE_PRICE_ID_BUSINESS_MONTHLY;
    delete process.env.STRIPE_PRICE_ID_BUSINESS_ANNUAL;
    process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';

    const now = new Date().toISOString();

    await db.insert(schema.users).values({
      id: 'user-1',
      email: 'billing@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Billing User',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });

    await db.insert(schema.plans).values([
      {
        id: 'plan-free',
        name: 'Free',
        slug: 'free',
        priceMonthlyCents: 0,
        priceAnnualCents: 0,
        features: ['basic'],
        limits: { apiCallsPerMonth: 100, apiKeys: 1, storageMb: 100, webhooks: 0 },
        sortOrder: 0,
        active: true,
        createdAt: now,
      },
      {
        id: 'plan-pro',
        name: 'Pro',
        slug: 'pro',
        priceMonthlyCents: 1900,
        priceAnnualCents: 19000,
        features: ['advanced'],
        limits: { apiCallsPerMonth: 10000, apiKeys: 10, storageMb: 5120, webhooks: 5 },
        sortOrder: 1,
        active: true,
        createdAt: now,
      },
      {
        id: 'plan-business',
        name: 'Business',
        slug: 'business',
        priceMonthlyCents: 4900,
        priceAnnualCents: 49000,
        features: ['team'],
        limits: { apiCallsPerMonth: 100000, apiKeys: 100, storageMb: 51200, webhooks: 100 },
        sortOrder: 2,
        active: true,
        createdAt: now,
      },
    ]);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('returns a demo checkout URL when Stripe is not configured', async () => {
    const result = await createCheckoutSession('user-1', 'plan-pro', 'monthly');

    expect(result.demo).toBe(true);
    expect(result.checkoutUrl).toContain('/billing?demo_checkout=true');
    expect(result.checkoutUrl).toContain('plan=pro');
  });

  it('rejects checkout when the user already has the selected active plan', async () => {
    await db.insert(schema.subscriptions).values({
      id: 'sub-1',
      userId: 'user-1',
      planId: 'plan-pro',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await expect(createCheckoutSession('user-1', 'plan-pro', 'monthly')).rejects.toThrow(
      'You are already on this plan',
    );
  });

  it('requires the billing portal for plan changes on active Stripe customers', async () => {
    await db.insert(schema.subscriptions).values({
      id: 'sub-customer',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_existing',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await expect(createCheckoutSession('user-1', 'plan-free', 'monthly')).rejects.toMatchObject({
      code: 'PLAN_CHANGE_REQUIRES_PORTAL',
      statusCode: 422,
    });
  });

  it('requires a Stripe price id when a live Stripe key is configured', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';

    await expect(createCheckoutSession('user-1', 'plan-pro', 'monthly')).rejects.toThrow(
      'Stripe price ID not found',
    );
  });

  it('requires a webhook secret before real checkout can charge customers', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    delete process.env.STRIPE_WEBHOOK_SECRET;
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';

    await expect(createCheckoutSession('user-1', 'plan-pro', 'monthly')).rejects.toMatchObject({
      code: 'STRIPE_NOT_CONFIGURED',
      statusCode: 503,
    });
  });

  it('creates a checkout session against Stripe when configuration is complete', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(stripePriceResponse(1900, 'month'))
      .mockResolvedValueOnce(stripeCheckoutResponse());
    vi.stubGlobal('fetch', fetchMock);

    const result = await createCheckoutSession('user-1', 'plan-pro', 'monthly');

    expect(result).toEqual({
      checkoutUrl: 'https://checkout.stripe.com/test-session',
      demo: false,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [, request] = fetchMock.mock.calls[1] as [string, { body: URLSearchParams }];
    const body = request.body.toString();
    expect(body).toContain('customer_email=billing%40example.com');
    expect(body).toContain('metadata%5BplanId%5D=plan-pro');
    expect(body).toContain('metadata%5Binterval%5D=monthly');
    expect(body).toContain('metadata%5BpriceId%5D=price_pro_monthly');
    expect(body).toContain('subscription_data%5Bmetadata%5D%5BuserId%5D=user-1');
    expect(body).toContain('subscription_data%5Bmetadata%5D%5BplanId%5D=plan-pro');
    expect(body).toContain('subscription_data%5Bmetadata%5D%5Binterval%5D=monthly');
    expect(body).toContain('subscription_data%5Bmetadata%5D%5BpriceId%5D=price_pro_monthly');
    expect(body).toContain('expires_at=');

    const [pendingSubscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.userId, 'user-1'))
      .limit(1);
    expect(pendingSubscription?.status).toBe('incomplete');
  });

  it('reuses the existing Stripe customer when a cancelled user re-subscribes', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';
    const now = new Date().toISOString();
    await db.insert(schema.subscriptions).values({
      id: 'sub-cancelled',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_existing_cancelled',
      status: 'cancelled',
      cancelledAt: now,
      createdAt: now,
      updatedAt: now,
    });

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(stripePriceResponse(1900, 'month'))
      .mockResolvedValueOnce(stripeCheckoutResponse());
    vi.stubGlobal('fetch', fetchMock);

    await createCheckoutSession('user-1', 'plan-pro', 'monthly');

    const [, request] = fetchMock.mock.calls[1] as [string, { body: URLSearchParams }];
    const body = request.body.toString();
    expect(body).toContain('customer=cus_existing_cancelled');
    expect(body).not.toContain('customer_email=');
  });

  it('rejects checkout when the Stripe price does not match the local plan', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';

    const fetchMock = vi.fn().mockResolvedValueOnce(stripePriceResponse(2900, 'month'));
    vi.stubGlobal('fetch', fetchMock);

    await expect(createCheckoutSession('user-1', 'plan-pro', 'monthly')).rejects.toMatchObject({
      code: 'STRIPE_PRICE_MISMATCH',
      statusCode: 422,
    });

    const rows = await db.select().from(schema.subscriptions);
    expect(rows).toHaveLength(0);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('rejects checkout when the Stripe price currency does not match the local plan', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(stripePriceResponse(1900, 'month', true, 'eur'));
    vi.stubGlobal('fetch', fetchMock);

    await expect(createCheckoutSession('user-1', 'plan-pro', 'monthly')).rejects.toMatchObject({
      code: 'STRIPE_PRICE_MISMATCH',
      statusCode: 422,
    });

    const rows = await db.select().from(schema.subscriptions);
    expect(rows).toHaveLength(0);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('rejects checkout when the Stripe price interval count does not match the local plan', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(stripePriceResponse(1900, 'month', true, 'usd', 3));
    vi.stubGlobal('fetch', fetchMock);

    await expect(createCheckoutSession('user-1', 'plan-pro', 'monthly')).rejects.toMatchObject({
      code: 'STRIPE_PRICE_MISMATCH',
      statusCode: 422,
    });

    const rows = await db.select().from(schema.subscriptions);
    expect(rows).toHaveLength(0);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('blocks a duplicate checkout while a same-plan checkout lock is fresh', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(stripePriceResponse(1900, 'month'))
      .mockResolvedValueOnce(stripeCheckoutResponse());
    vi.stubGlobal('fetch', fetchMock);

    await createCheckoutSession('user-1', 'plan-pro', 'monthly');

    await expect(createCheckoutSession('user-1', 'plan-pro', 'monthly')).rejects.toMatchObject({
      code: 'CHECKOUT_IN_PROGRESS',
      statusCode: 409,
    });
    await expect(createCheckoutSession('user-1', 'plan-pro', 'annual')).rejects.toMatchObject({
      code: 'CHECKOUT_IN_PROGRESS',
      statusCode: 409,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('blocks a different plan while a pending checkout is fresh', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';
    process.env.STRIPE_PRICE_ID_BUSINESS_MONTHLY = 'price_business_monthly';

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(stripePriceResponse(1900, 'month'))
      .mockResolvedValueOnce(stripeCheckoutResponse());
    vi.stubGlobal('fetch', fetchMock);

    await createCheckoutSession('user-1', 'plan-pro', 'monthly');

    await expect(createCheckoutSession('user-1', 'plan-business', 'monthly')).rejects.toMatchObject(
      {
        code: 'CHECKOUT_IN_PROGRESS',
        statusCode: 409,
      },
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('releases a new pending checkout lock when Stripe session creation fails', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          active: true,
          unit_amount: 1900,
          currency: 'usd',
          recurring: { interval: 'month', interval_count: 1 },
        }),
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: 'stripe unavailable' }),
      })
      .mockResolvedValueOnce(stripePriceResponse(1900, 'month'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ url: 'https://checkout.stripe.com/retry-session' }),
      });
    vi.stubGlobal('fetch', fetchMock);

    await expect(createCheckoutSession('user-1', 'plan-pro', 'monthly')).rejects.toMatchObject({
      code: 'STRIPE_ERROR',
      statusCode: 502,
    });

    const result = await createCheckoutSession('user-1', 'plan-pro', 'monthly');
    expect(result.checkoutUrl).toBe('https://checkout.stripe.com/retry-session');
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('rejects checkout and portal sessions for soft-deleted users', async () => {
    await db
      .update(schema.users)
      .set({ deletedAt: new Date().toISOString() })
      .where(eq(schema.users.id, 'user-1'));

    await expect(createCheckoutSession('user-1', 'plan-pro', 'monthly')).rejects.toThrow(
      'User not found',
    );
    await expect(createPortalSession('user-1')).rejects.toThrow('User not found');
  });

  it('returns a demo portal URL without a Stripe key', async () => {
    await db.insert(schema.subscriptions).values({
      id: 'sub-portal',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: null,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const result = await createPortalSession('user-1');

    expect(result.demo).toBe(true);
    expect(result.portalUrl).toContain('/billing?demo_portal=true');
  });

  it('rejects portal creation when no Stripe customer exists', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    await db.insert(schema.subscriptions).values({
      id: 'sub-no-stripe-customer',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: null,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await expect(createPortalSession('user-1')).rejects.toThrow('No active subscription found');
  });

  it('returns null payment method details outside demo mode', async () => {
    expect(await getPaymentMethod('user-1')).toEqual({
      paymentMethod: null,
    });
  });

  it('fetches live payment method details from Stripe for active subscribers', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    await db.insert(schema.subscriptions).values({
      id: 'sub-card',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_card',
      stripeSubscriptionId: 'sub_card',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes('/subscriptions/sub_card')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            default_payment_method: {
              card: {
                brand: 'visa',
                last4: '1111',
                exp_month: 1,
                exp_year: 2027,
              },
            },
          }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: async () => ({
          data: [
            {
              card: {
                brand: 'mastercard',
                last4: '4444',
                exp_month: 8,
                exp_year: 2028,
              },
            },
          ],
        }),
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(getPaymentMethod('user-1')).resolves.toEqual({
      paymentMethod: {
        brand: 'visa',
        last4: '1111',
        expMonth: 1,
        expYear: 2027,
      },
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.stripe.com/v1/subscriptions/sub_card?expand[]=default_payment_method',
      {
        headers: {
          Authorization: 'Bearer sk_test_123',
        },
      },
    );
  });

  it('uses the customer invoice default payment method when no subscription id is stored', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    await db.insert(schema.subscriptions).values({
      id: 'sub-customer-default',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_default',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes('/customers/cus_default')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            invoice_settings: {
              default_payment_method: {
                card: {
                  brand: 'amex',
                  last4: '0005',
                  exp_month: 9,
                  exp_year: 2029,
                },
              },
            },
          }),
        });
      }

      return Promise.resolve({ ok: false, status: 404, json: async () => ({}) });
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(getPaymentMethod('user-1')).resolves.toEqual({
      paymentMethod: {
        brand: 'amex',
        last4: '0005',
        expMonth: 9,
        expYear: 2029,
      },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.stripe.com/v1/customers/cus_default?expand[]=invoice_settings.default_payment_method',
      {
        headers: {
          Authorization: 'Bearer sk_test_123',
        },
      },
    );
  });

  it('resolves string Stripe payment method ids before falling back to card list', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    await db.insert(schema.subscriptions).values({
      id: 'sub-string-default',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_string_default',
      stripeSubscriptionId: 'sub_string_default',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes('/subscriptions/sub_string_default')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ default_payment_method: 'pm_string_default' }),
        });
      }

      if (url.includes('/payment_methods/pm_string_default')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            card: {
              brand: 'visa',
              last4: '2222',
              exp_month: 2,
              exp_year: 2030,
            },
          }),
        });
      }

      return Promise.resolve({ ok: false, status: 404, json: async () => ({}) });
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(getPaymentMethod('user-1')).resolves.toEqual({
      paymentMethod: {
        brand: 'visa',
        last4: '2222',
        expMonth: 2,
        expYear: 2030,
      },
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://api.stripe.com/v1/payment_methods/pm_string_default',
      {
        headers: {
          Authorization: 'Bearer sk_test_123',
        },
      },
    );
  });

  it('creates a subscription record from checkout.session.completed events', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';

    await handleWebhookEvent('checkout.session.completed', {
      customer: 'cus_new',
      subscription: 'sub_new',
      metadata: {
        userId: 'user-1',
        planId: 'plan-pro',
      },
      payment_status: 'paid',
    });

    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.userId, 'user-1'))
      .limit(1);
    expect(subscription?.planId).toBe('plan-pro');
    expect(subscription?.stripeCustomerId).toBe('cus_new');
    expect(subscription?.stripeSubscriptionId).toBe('sub_new');
    expect(subscription?.status).toBe('active');
  });

  it('updates existing subscriptions from checkout completion without dropping period data', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    await db.insert(schema.subscriptions).values({
      id: 'sub-existing',
      userId: 'user-1',
      planId: 'plan-free',
      stripeCustomerId: 'cus_existing',
      stripeSubscriptionId: 'sub_old',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await handleWebhookEvent('checkout.session.completed', {
      customer: 'cus_existing',
      subscription: 'sub_new',
      metadata: {
        userId: 'user-1',
        planId: 'plan-pro',
        interval: 'annual',
      },
      payment_status: 'paid',
    });

    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.userId, 'user-1'))
      .limit(1);
    expect(subscription?.planId).toBe('plan-pro');
    expect(subscription?.stripeSubscriptionId).toBe('sub_new');
    expect(subscription?.currentPeriodStart).toBeTruthy();
    expect(subscription?.currentPeriodEnd).toBeTruthy();
  });

  it('stores paid invoices idempotently and updates subscription statuses from Stripe events', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_BUSINESS_MONTHLY = 'price_business_monthly';

    await db.insert(schema.subscriptions).values({
      id: 'sub-live',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_live',
      stripeSubscriptionId: 'sub_live',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const invoiceDispatches = await handleWebhookEvent('invoice.paid', {
      id: 'in_123',
      customer: 'cus_live',
      amount_paid: 1900,
      currency: 'usd',
      invoice_pdf: 'https://example.com/invoice.pdf',
      period_start: 1_700_000_000,
      period_end: 1_700_086_400,
    });

    await handleWebhookEvent('invoice.paid', {
      id: 'in_123',
      customer: 'cus_live',
      amount_paid: 1900,
      currency: 'usd',
    });

    await handleWebhookEvent('invoice.payment_failed', {
      customer: 'cus_live',
    });

    await handleWebhookEvent('customer.subscription.updated', {
      id: 'sub_live',
      status: 'trialing',
      current_period_start: 1_700_000_000,
      current_period_end: 1_700_086_400,
      items: {
        data: [{ price: { id: 'price_business_monthly' } }],
      },
    });

    await handleWebhookEvent('customer.subscription.deleted', {
      id: 'sub_live',
    });

    await handleWebhookEvent('unknown.event', {});

    const invoices = await db.select().from(schema.invoices);
    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-live'))
      .limit(1);

    expect(invoices).toHaveLength(1);
    expect(invoices[0]?.stripeInvoiceId).toBe('in_123');
    expect(invoiceDispatches).toEqual([
      {
        userId: 'user-1',
        eventType: 'invoice.paid',
        data: expect.objectContaining({
          invoiceId: 'in_123',
          amountCents: 1900,
          currency: 'usd',
        }),
      },
    ]);
    expect(subscription?.status).toBe('cancelled');
    expect(subscription?.planId).toBe('plan-business');
    expect(subscription?.cancelledAt).toBeTruthy();
  });

  it('persists scheduled cancellation state from subscription updates', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';

    await db.insert(schema.subscriptions).values({
      id: 'sub-scheduled-cancel',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_cancel',
      stripeSubscriptionId: 'sub_cancel',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const cancelAt = 1_700_086_400;
    const dispatches = await handleWebhookEvent('customer.subscription.updated', {
      id: 'sub_cancel',
      status: 'active',
      current_period_end: cancelAt,
      cancel_at_period_end: true,
      cancel_at: cancelAt,
    });

    let [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-scheduled-cancel'))
      .limit(1);

    expect(subscription?.status).toBe('active');
    expect(Date.parse(subscription?.cancelledAt ?? '')).toBe(cancelAt * 1000);
    expect(dispatches[0]?.data).toEqual(
      expect.objectContaining({
        status: 'active',
        cancelledAt: new Date(cancelAt * 1000).toISOString(),
      }),
    );

    await handleWebhookEvent('customer.subscription.updated', {
      id: 'sub_cancel',
      cancel_at_period_end: false,
      cancel_at: null,
    });

    [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-scheduled-cancel'))
      .limit(1);

    expect(subscription?.cancelledAt).toBeNull();
  });

  it('records failed invoice attempts in billing history', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';

    await db.insert(schema.subscriptions).values({
      id: 'sub-failed-invoice',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_failed_invoice',
      stripeSubscriptionId: 'sub_failed_invoice',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await handleWebhookEvent('invoice.payment_failed', {
      id: 'in_failed',
      customer: 'cus_failed_invoice',
      amount_due: 2900,
      amount_remaining: 2900,
      currency: 'usd',
      status: 'open',
      period_start: 1_700_000_000,
      period_end: 1_700_086_400,
      created: 1_700_000_100,
    });
    await handleWebhookEvent('invoice.payment_failed', {
      id: 'in_failed',
      customer: 'cus_failed_invoice',
      amount_due: 2900,
      currency: 'usd',
      status: 'open',
    });

    const invoiceRows = await db
      .select()
      .from(schema.invoices)
      .where(eq(schema.invoices.stripeInvoiceId, 'in_failed'));
    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-failed-invoice'))
      .limit(1);

    expect(invoiceRows).toHaveLength(1);
    expect(invoiceRows[0]?.amountCents).toBe(2900);
    expect(invoiceRows[0]?.status).toBe('open');
    expect(subscription?.status).toBe('past_due');
  });

  it('marks a previously failed invoice paid and restores the subscription', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';

    await db.insert(schema.subscriptions).values({
      id: 'sub-recovered-invoice',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_recovered_invoice',
      stripeSubscriptionId: 'sub_recovered_invoice',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await handleWebhookEvent('invoice.payment_failed', {
      id: 'in_recovered',
      customer: 'cus_recovered_invoice',
      amount_due: 2900,
      amount_remaining: 2900,
      currency: 'usd',
      status: 'open',
      period_start: 1_700_000_000,
      period_end: 1_700_086_400,
      created: 1_700_000_100,
    });

    const dispatches = await handleWebhookEvent('invoice.paid', {
      id: 'in_recovered',
      customer: 'cus_recovered_invoice',
      amount_paid: 2900,
      currency: 'usd',
      invoice_pdf: 'https://example.com/recovered.pdf',
      period_start: 1_700_000_000,
      period_end: 1_700_086_400,
    });

    const [invoice] = await db
      .select()
      .from(schema.invoices)
      .where(eq(schema.invoices.stripeInvoiceId, 'in_recovered'))
      .limit(1);
    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-recovered-invoice'))
      .limit(1);

    expect(invoice?.status).toBe('paid');
    expect(invoice?.amountCents).toBe(2900);
    expect(invoice?.invoicePdfUrl).toBe('https://example.com/recovered.pdf');
    expect(subscription?.status).toBe('active');
    expect(dispatches[0]?.eventType).toBe('invoice.paid');
  });

  it('maps subscription-created Stripe price IDs from env for existing customers', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_BUSINESS_ANNUAL = 'price_business_annual';

    await db.insert(schema.subscriptions).values({
      id: 'sub-existing-customer',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_existing',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const dispatches = await handleWebhookEvent('customer.subscription.created', {
      id: 'sub_created',
      customer: 'cus_existing',
      status: 'active',
      current_period_start: 1_700_000_000,
      current_period_end: 1_702_592_000,
      items: {
        data: [{ price: { id: 'price_business_annual' } }],
      },
    });

    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-existing-customer'))
      .limit(1);

    expect(subscription?.stripeSubscriptionId).toBe('sub_created');
    expect(subscription?.planId).toBe('plan-business');
    expect(dispatches).toEqual([
      {
        userId: 'user-1',
        eventType: 'subscription.created',
        data: expect.objectContaining({
          subscriptionId: 'sub_created',
          planId: 'plan-business',
        }),
      },
    ]);
  });

  it('updates pending checkout rows when subscription-created arrives before checkout completion', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_BUSINESS_ANNUAL = 'price_business_annual';

    const now = new Date().toISOString();
    await db.insert(schema.subscriptions).values({
      id: 'sub-pending-checkout',
      userId: 'user-1',
      planId: 'plan-pro',
      status: 'incomplete',
      createdAt: now,
      updatedAt: now,
    });

    const dispatches = await handleWebhookEvent('customer.subscription.created', {
      id: 'sub_created_before_checkout',
      customer: 'cus_before_checkout',
      status: 'active',
      current_period_start: 1_700_000_000,
      current_period_end: 1_702_592_000,
      metadata: {
        userId: 'user-1',
        planId: 'plan-business',
      },
      items: {
        data: [{ price: { id: 'price_business_annual' } }],
      },
    });

    const subscriptions = await db.select().from(schema.subscriptions);
    expect(subscriptions).toHaveLength(1);
    expect(subscriptions[0]?.id).toBe('sub-pending-checkout');
    expect(subscriptions[0]?.stripeSubscriptionId).toBe('sub_created_before_checkout');
    expect(subscriptions[0]?.stripeCustomerId).toBe('cus_before_checkout');
    expect(subscriptions[0]?.planId).toBe('plan-business');
    expect(subscriptions[0]?.status).toBe('active');
    expect(dispatches).toEqual([
      {
        userId: 'user-1',
        eventType: 'subscription.created',
        data: expect.objectContaining({
          subscriptionId: 'sub_created_before_checkout',
          planId: 'plan-business',
        }),
      },
    ]);
  });

  it('treats incomplete subscription-created events as updates, not creation confirmations', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_BUSINESS_ANNUAL = 'price_business_annual';

    const now = new Date().toISOString();
    await db.insert(schema.subscriptions).values({
      id: 'sub-pending-incomplete',
      userId: 'user-1',
      planId: 'plan-pro',
      status: 'incomplete',
      createdAt: now,
      updatedAt: now,
    });

    const dispatches = await handleWebhookEvent('customer.subscription.created', {
      id: 'sub_incomplete_before_payment',
      customer: 'cus_incomplete_before_payment',
      status: 'incomplete',
      current_period_start: 1_700_000_000,
      current_period_end: 1_702_592_000,
      metadata: {
        userId: 'user-1',
        planId: 'plan-business',
      },
      items: {
        data: [{ price: { id: 'price_business_annual' } }],
      },
    });

    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-pending-incomplete'))
      .limit(1);

    expect(subscription?.status).toBe('incomplete');
    expect(dispatches).toEqual([
      {
        userId: 'user-1',
        eventType: 'subscription.updated',
        data: expect.objectContaining({
          subscriptionId: 'sub_incomplete_before_payment',
          status: 'incomplete',
          planId: 'plan-business',
        }),
      },
    ]);
  });
});
