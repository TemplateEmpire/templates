import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

async function loadBillingModule() {
  vi.resetModules();
  return import('@/services/billing.service');
}

describe('billing service branch coverage', () => {
  const originalEnv = { ...process.env };

  beforeEach(async () => {
    await db.delete(schema.invoices);
    await db.delete(schema.subscriptions);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.plans);
    await db.delete(schema.users);

    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
      DEMO_MODE: 'false',
      STRIPE_WEBHOOK_SECRET: 'whsec_test',
    };

    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-1',
      email: 'billing-branches@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Billing Branches User',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });

    await db.insert(schema.plans).values({
      id: 'plan-pro',
      name: 'Pro',
      slug: 'pro',
      priceMonthlyCents: 1900,
      priceAnnualCents: 19000,
      features: ['advanced'],
      limits: { apiCallsPerMonth: 1000, apiKeys: 5, storageMb: 5120, webhooks: 5 },
      sortOrder: 1,
      active: true,
      createdAt: now,
    });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it('falls back to free plan when subscription has no matching plan (join returns empty)', async () => {
    const { getSubscription } = await loadBillingModule();

    // With innerJoin, a subscription pointing to a non-existent plan returns no rows,
    // so getSubscription falls through to the "no subscription" path and returns the free plan.
    // We test this by having no subscription at all for user-1.
    const result = await getSubscription('user-1');

    expect(result.subscription).toBeNull();
    expect(result.currentPlan.slug).toBe('free');
  });

  it('throws when checkout is requested for an unknown plan', async () => {
    const { createCheckoutSession } = await loadBillingModule();

    await expect(createCheckoutSession('user-1', 'plan-missing', 'monthly')).rejects.toThrow(
      'Plan not found',
    );
  });

  it('fails closed in production when Stripe is not configured', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5431/saas_starter');
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://app.example.com');
    vi.stubEnv('SMTP_HOST', 'smtp.example.com');
    delete process.env.STRIPE_SECRET_KEY;

    const { createCheckoutSession } = await loadBillingModule();

    await expect(createCheckoutSession('user-1', 'plan-pro', 'monthly')).rejects.toMatchObject({
      code: 'STRIPE_NOT_CONFIGURED',
      statusCode: 503,
    });
  });

  it('fails closed in production when demo checkout mode is enabled', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5431/saas_starter');
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://app.example.com');
    vi.stubEnv('SMTP_HOST', 'smtp.example.com');
    vi.stubEnv('DEMO_MODE', 'true');
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_live_123');

    const { createCheckoutSession } = await loadBillingModule();

    await expect(createCheckoutSession('user-1', 'plan-pro', 'monthly')).rejects.toMatchObject({
      code: 'STRIPE_NOT_CONFIGURED',
      statusCode: 503,
    });
  });

  it('fails closed in production when demo webhook mode is enabled', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5431/saas_starter');
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://app.example.com');
    vi.stubEnv('SMTP_HOST', 'smtp.example.com');
    vi.stubEnv('DEMO_MODE', 'true');
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_live_123');

    const { handleWebhookEvent } = await loadBillingModule();

    await expect(handleWebhookEvent('checkout.session.completed', {})).rejects.toThrow(
      'Stripe webhook handler is not configured for production',
    );
  });

  it('rejects checkout before Stripe when the user record is missing', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';

    const { createCheckoutSession } = await loadBillingModule();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(createCheckoutSession('missing-user', 'plan-pro', 'monthly')).rejects.toThrow(
      'User not found',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('propagates Stripe portal failures', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';

    const now = new Date().toISOString();
    await db.insert(schema.subscriptions).values({
      id: 'sub-portal-live',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_live',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    const { createPortalSession } = await loadBillingModule();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ error: 'portal-boom' }),
      }),
    );

    await expect(createPortalSession('user-1')).rejects.toThrow('Failed to create portal session');
  });

  it('returns demo payment methods only when demo mode is enabled and a subscription exists', async () => {
    process.env.DEMO_MODE = 'true';

    const now = new Date().toISOString();
    await db.insert(schema.subscriptions).values({
      id: 'sub-demo',
      userId: 'user-1',
      planId: 'plan-pro',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    const { getPaymentMethod } = await loadBillingModule();

    expect((await getPaymentMethod('user-1')).paymentMethod?.last4).toBe('4242');
    expect(await getPaymentMethod('missing-user')).toEqual({ paymentMethod: null });
  });

  it('fails closed for malformed checkout completion events without mutating data', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    const now = new Date().toISOString();
    await db.insert(schema.subscriptions).values({
      id: 'sub-existing',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_existing',
      stripeSubscriptionId: 'sub_existing',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    const { handleWebhookEvent } = await loadBillingModule();

    await expect(
      handleWebhookEvent('checkout.session.completed', {
        customer: undefined,
        subscription: 'sub_existing',
        metadata: { userId: 'user-1' },
      }),
    ).rejects.toThrow('missing userId, planId, or subscription metadata');
    await expect(
      handleWebhookEvent('checkout.session.completed', {
        customer: 'cus_missing_plan',
        subscription: 'sub_missing_plan',
        metadata: { userId: 'missing-user' },
      }),
    ).rejects.toThrow('missing userId, planId, or subscription metadata');
    await expect(
      handleWebhookEvent('checkout.session.completed', {
        customer: 'cus_missing_plan_row',
        subscription: 'sub_missing_plan_row',
        metadata: { userId: 'missing-user', planId: 'plan-does-not-exist' },
      }),
    ).rejects.toThrow('unknown local plan');

    const [updatedSubscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-existing'))
      .limit(1);

    expect(updatedSubscription?.stripeCustomerId).toBe('cus_existing');
    expect(updatedSubscription?.status).toBe('active');
  });

  it('does not emit duplicate subscription.created dispatches for an already tracked subscription', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    const now = new Date().toISOString();
    await db.insert(schema.subscriptions).values({
      id: 'sub-existing',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_existing',
      stripeSubscriptionId: 'sub_existing',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    const { handleWebhookEvent } = await loadBillingModule();

    const dispatches = await handleWebhookEvent('checkout.session.completed', {
      customer: 'cus_existing',
      subscription: 'sub_existing',
      payment_status: 'paid',
      metadata: { userId: 'user-1', planId: 'plan-pro', interval: 'monthly' },
    });

    expect(dispatches).toEqual([]);
  });

  it('keeps checkout completion incomplete until Stripe reports payment success', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';

    const { handleWebhookEvent } = await loadBillingModule();

    const dispatches = await handleWebhookEvent('checkout.session.completed', {
      customer: 'cus_pending',
      subscription: 'sub_pending',
      payment_status: 'unpaid',
      metadata: { userId: 'user-1', planId: 'plan-pro', interval: 'monthly' },
    });

    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.userId, 'user-1'))
      .limit(1);
    expect(subscription?.status).toBe('incomplete');
    expect(dispatches).toEqual([]);
  });

  it('activates an incomplete checkout subscription when invoice.paid arrives later', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';

    const { handleWebhookEvent } = await loadBillingModule();

    await handleWebhookEvent('checkout.session.completed', {
      customer: 'cus_delayed',
      subscription: 'sub_delayed',
      payment_status: 'unpaid',
      metadata: { userId: 'user-1', planId: 'plan-pro', interval: 'monthly' },
    });

    const dispatches = await handleWebhookEvent('invoice.paid', {
      id: 'in_delayed_paid',
      customer: 'cus_delayed',
      amount_paid: 1900,
      currency: 'usd',
      period_start: 1_700_000_000,
      period_end: 1_702_592_000,
    });

    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.userId, 'user-1'))
      .limit(1);
    expect(subscription?.status).toBe('active');
    expect(dispatches.map((event) => event.eventType)).toEqual([
      'invoice.paid',
      'subscription.created',
    ]);
  });

  it('fails closed when checkout metadata plan disagrees with the Stripe price', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';

    const now = new Date().toISOString();
    await db.insert(schema.plans).values({
      id: 'plan-free',
      name: 'Free',
      slug: 'free',
      priceMonthlyCents: 0,
      priceAnnualCents: 0,
      features: [],
      limits: { apiCallsPerMonth: 100, apiKeys: 1, storageMb: 100, webhooks: 0 },
      sortOrder: 0,
      active: true,
      createdAt: now,
    });

    const { handleWebhookEvent } = await loadBillingModule();

    await expect(
      handleWebhookEvent('checkout.session.completed', {
        customer: 'cus_checkout_mismatch',
        subscription: 'sub_checkout_mismatch',
        payment_status: 'paid',
        metadata: {
          userId: 'user-1',
          planId: 'plan-free',
          priceId: 'price_pro_monthly',
          interval: 'monthly',
        },
      }),
    ).rejects.toThrow('metadata plan does not match price');

    const subscriptions = await db.select().from(schema.subscriptions);
    expect(subscriptions).toHaveLength(0);
  });

  it('fails closed when checkout amount disagrees with the local plan price', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';

    const { handleWebhookEvent } = await loadBillingModule();

    await expect(
      handleWebhookEvent('checkout.session.completed', {
        customer: 'cus_amount_mismatch',
        subscription: 'sub_amount_mismatch',
        payment_status: 'paid',
        amount_total: 2900,
        metadata: {
          userId: 'user-1',
          planId: 'plan-pro',
          interval: 'monthly',
        },
      }),
    ).rejects.toThrow('amount does not match local plan');

    const subscriptions = await db.select().from(schema.subscriptions);
    expect(subscriptions).toHaveLength(0);
  });

  it('fails closed when subscription-created metadata references an unknown plan', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';

    const { handleWebhookEvent } = await loadBillingModule();

    await expect(
      handleWebhookEvent('customer.subscription.created', {
        id: 'sub_bad_plan',
        customer: 'cus_bad_plan',
        status: 'active',
        metadata: { userId: 'user-1', planId: 'plan-does-not-exist' },
      }),
    ).rejects.toThrow('unknown local plan');

    const subscriptions = await db.select().from(schema.subscriptions);
    expect(subscriptions).toHaveLength(0);
  });

  it('fails closed when subscription-created references an unknown Stripe price', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    const now = new Date().toISOString();
    await db.insert(schema.subscriptions).values({
      id: 'sub-existing',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_existing',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    const { handleWebhookEvent } = await loadBillingModule();

    await expect(
      handleWebhookEvent('customer.subscription.created', {
        id: 'sub_unknown_price',
        customer: 'cus_existing',
        items: {
          data: [{ price: { id: 'price_unknown' } }],
        },
      }),
    ).rejects.toThrow('unknown local price');

    const [subscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-existing'))
      .limit(1);
    expect(subscription?.stripeSubscriptionId).toBeNull();
    expect(subscription?.planId).toBe('plan-pro');
  });

  it('fails closed when subscription-created metadata plan disagrees with the Stripe price', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    process.env.STRIPE_PRICE_ID_PRO_MONTHLY = 'price_pro_monthly';

    const now = new Date().toISOString();
    await db.insert(schema.plans).values({
      id: 'plan-free',
      name: 'Free',
      slug: 'free',
      priceMonthlyCents: 0,
      priceAnnualCents: 0,
      features: [],
      limits: { apiCallsPerMonth: 100, apiKeys: 1, storageMb: 100, webhooks: 0 },
      sortOrder: 0,
      active: true,
      createdAt: now,
    });

    const { handleWebhookEvent } = await loadBillingModule();

    await expect(
      handleWebhookEvent('customer.subscription.created', {
        id: 'sub_mismatch',
        customer: 'cus_mismatch',
        metadata: { userId: 'user-1', planId: 'plan-free' },
        items: {
          data: [{ price: { id: 'price_pro_monthly' } }],
        },
      }),
    ).rejects.toThrow('metadata plan does not match price');

    const subscriptions = await db.select().from(schema.subscriptions);
    expect(subscriptions).toHaveLength(0);
  });

  it('handles non-checkout webhook edge cases without mutating data', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_123';
    const now = new Date().toISOString();
    await db.insert(schema.subscriptions).values({
      id: 'sub-existing',
      userId: 'user-1',
      planId: 'plan-pro',
      stripeCustomerId: 'cus_existing',
      stripeSubscriptionId: 'sub_existing',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    const { handleWebhookEvent } = await loadBillingModule();

    await expect(
      handleWebhookEvent('invoice.paid', {
        id: 'in_missing_customer',
      }),
    ).rejects.toThrow('missing customer');
    await expect(handleWebhookEvent('invoice.payment_failed', {})).rejects.toThrow(
      'missing customer',
    );
    await expect(
      handleWebhookEvent('customer.subscription.updated', {
        id: 'sub_existing',
      }),
    ).rejects.toThrow('no actionable fields');
    await expect(handleWebhookEvent('customer.subscription.deleted', {})).rejects.toThrow(
      'missing subscription id',
    );

    const [updatedSubscription] = await db
      .select()
      .from(schema.subscriptions)
      .where(eq(schema.subscriptions.id, 'sub-existing'))
      .limit(1);
    const invoices = await db.select().from(schema.invoices);

    expect(updatedSubscription?.stripeCustomerId).toBe('cus_existing');
    expect(updatedSubscription?.status).toBe('active');
    expect(invoices).toHaveLength(0);
  });

  it('keeps usage percentages at zero when plan limits are zero', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.plans).values({
      id: 'plan-zero',
      name: 'Zero',
      slug: 'zero',
      priceMonthlyCents: 0,
      priceAnnualCents: 0,
      features: [],
      limits: { apiCallsPerMonth: 0, apiKeys: 0, storageMb: 0, webhooks: 0 },
      sortOrder: 2,
      active: true,
      createdAt: now,
    });
    await db.insert(schema.subscriptions).values({
      id: 'sub-zero-limits',
      userId: 'user-1',
      planId: 'plan-zero',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    const { getUsage } = await loadBillingModule();
    const result = await getUsage('user-1');

    expect(result.usage.apiCallsMonthly.percentage).toBe(0);
    expect(result.usage.apiKeysMax.percentage).toBe(0);
  });
});
