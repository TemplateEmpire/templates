import { describe, it, expect, beforeEach, vi } from 'vitest';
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

describe('billing service', () => {
  beforeEach(async () => {
    await db.delete(schema.invoices);
    await db.delete(schema.subscriptions);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.webhooks);
    await db.delete(schema.uploads);
    await db.delete(schema.apiKeys);
    await db.delete(schema.analyticsEvents);
    await db.delete(schema.plans);
    await db.delete(schema.users);

    await db.insert(schema.users).values({
      id: 'user-1',
      email: 'test@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Test',
      role: 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const now = new Date().toISOString();
    await db.insert(schema.plans).values([
      {
        id: 'plan-free',
        name: 'Free',
        slug: 'free',
        priceMonthlyCents: 0,
        priceAnnualCents: 0,
        features: ['100 API calls'],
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
        features: ['10000 API calls'],
        limits: { apiCallsPerMonth: 10000, apiKeys: 10, storageMb: 5120, webhooks: 5 },
        sortOrder: 1,
        active: true,
        createdAt: now,
      },
    ]);

    await db.insert(schema.subscriptions).values({
      id: 'sub-1',
      userId: 'user-1',
      planId: 'plan-pro',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    await db.insert(schema.invoices).values([
      {
        id: 'inv-1',
        userId: 'user-1',
        stripeInvoiceId: 'in_1',
        amountCents: 1900,
        currency: 'usd',
        status: 'paid',
        periodStart: now,
        periodEnd: now,
        createdAt: now,
      },
      {
        id: 'inv-2',
        userId: 'user-1',
        stripeInvoiceId: 'in_2',
        amountCents: 1900,
        currency: 'usd',
        status: 'paid',
        periodStart: now,
        periodEnd: now,
        createdAt: now,
      },
    ]);
  });

  it('returns active plans sorted by price', async () => {
    const { getPlans } = await import('@/services/billing.service');
    const result = await getPlans();
    expect(result.plans).toHaveLength(2);
    expect(result.plans[0]!.slug).toBe('free');
    expect(result.plans[1]!.slug).toBe('pro');
    expect(result.plans[1]!.priceMonthly).toBe(1900);
  });

  it('returns current subscription with plan info', async () => {
    const { getSubscription } = await import('@/services/billing.service');
    const result = await getSubscription('user-1');
    expect(result.subscription).not.toBeNull();
    expect(result.subscription!.plan.slug).toBe('pro');
    expect(result.subscription!.status).toBe('active');
  });

  it('returns free tier for users without subscription', async () => {
    await db.delete(schema.subscriptions);

    const { getSubscription } = await import('@/services/billing.service');
    const result = await getSubscription('user-1');
    expect(result.subscription).toBeNull();
    expect(result.currentPlan.slug).toBe('free');
  });

  it('returns invoices with pagination', async () => {
    const { getInvoices } = await import('@/services/billing.service');
    const result = await getInvoices('user-1', 1, 1);
    expect(result.invoices).toHaveLength(1);
    expect(result.meta.total).toBe(2);
    expect(result.meta.hasMore).toBe(true);
  });

  it('returns usage against plan limits', async () => {
    await db.insert(schema.webhooks).values([
      {
        id: 'hook-active',
        userId: 'user-1',
        url: 'https://example.com/active',
        encryptedSecret: 'secret',
        active: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'hook-inactive',
        userId: 'user-1',
        url: 'https://example.com/inactive',
        encryptedSecret: 'secret',
        active: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);

    const now = new Date();
    const old = new Date(now);
    old.setUTCMonth(old.getUTCMonth() - 1);
    await db.insert(schema.analyticsEvents).values([
      {
        id: 'event-page-view',
        userId: 'user-1',
        eventType: 'page_view',
        pagePath: '/pricing',
        sessionId: 'session-page-view',
        createdAt: now.toISOString(),
      },
      {
        id: 'event-api-request',
        userId: 'user-1',
        eventType: 'api_request',
        pagePath: '/api/test',
        source: 'api_key',
        sessionId: 'key-1',
        createdAt: now.toISOString(),
      },
      {
        id: 'event-old-api-request',
        userId: 'user-1',
        eventType: 'api_request',
        pagePath: '/api/test',
        source: 'api_key',
        sessionId: 'key-1',
        createdAt: old.toISOString(),
      },
    ]);

    const { getUsage } = await import('@/services/billing.service');
    const result = await getUsage('user-1');
    expect(result.plan.slug).toBe('pro');
    expect(result.usage.apiCallsMonthly.current).toBe(1);
    expect(result.usage.apiCallsMonthly.limit).toBe(10000);
    expect(result.usage.apiKeysMax.limit).toBe(10);
    expect(result.usage.webhooksMax).toMatchObject({ current: 1, limit: 5, percentage: 20 });
  });

  it('uses paid plan limits while a subscription is trialing', async () => {
    await db
      .update(schema.subscriptions)
      .set({ status: 'trialing' })
      .where(eq(schema.subscriptions.userId, 'user-1'));

    const { getUsage } = await import('@/services/billing.service');
    const result = await getUsage('user-1');

    expect(result.plan.slug).toBe('pro');
    expect(result.usage.apiCallsMonthly.limit).toBe(10000);
  });
});
