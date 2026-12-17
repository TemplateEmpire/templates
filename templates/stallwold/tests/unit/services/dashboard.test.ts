import { describe, it, expect, beforeEach, vi } from 'vitest';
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

describe('dashboard service', () => {
  beforeEach(async () => {
    // Clear tables
    await db.delete(schema.analyticsEvents);
    await db.delete(schema.auditLog);
    await db.delete(schema.marketplaceCommissions);
    await db.delete(schema.marketplaceOrderItems);
    await db.delete(schema.marketplaceOrders);
    await db.delete(schema.marketplaceProducts);
    await db.delete(schema.marketplaceSellers);
    await db.delete(schema.marketplaceCategories);
    await db.delete(schema.notifications);
    await db.delete(schema.users);

    // Seed test data
    const now = new Date();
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

    await db.insert(schema.marketplaceCategories).values({
      id: 'cat-1',
      name: 'Studio',
      slug: 'studio',
      sortOrder: 1,
      featured: true,
      createdAt: now.toISOString(),
    });
    await db.insert(schema.marketplaceSellers).values({
      id: 'seller-1',
      userId: 'user-1',
      storeName: 'Test Seller',
      slug: 'test-seller',
      status: 'active',
      payoutStatus: 'ready',
      commissionRateBps: 1200,
      ratingAverage: 480,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });
    await db.insert(schema.marketplaceProducts).values({
      id: 'product-1',
      sellerId: 'seller-1',
      categoryId: 'cat-1',
      title: 'Test Product',
      slug: 'test-product',
      status: 'active',
      priceCents: 10000,
      stockQuantity: 10,
      ratingAverage: 480,
      reviewCount: 1,
      featured: true,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });
    await db.insert(schema.marketplaceOrders).values({
      id: 'order-1',
      buyerUserId: 'user-1',
      orderNumber: 'STW-TEST',
      status: 'paid',
      paymentStatus: 'paid',
      subtotalCents: 10000,
      platformFeeCents: 1200,
      totalCents: 10000,
      buyerEmail: 'test@example.com',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });
    await db.insert(schema.marketplaceOrderItems).values({
      id: 'item-1',
      orderId: 'order-1',
      sellerId: 'seller-1',
      productId: 'product-1',
      productTitle: 'Test Product',
      quantity: 1,
      unitPriceCents: 10000,
      totalCents: 10000,
      fulfillmentStatus: 'queued',
      createdAt: now.toISOString(),
    });
    await db.insert(schema.marketplaceCommissions).values({
      id: 'commission-1',
      sellerId: 'seller-1',
      orderItemId: 'item-1',
      amountCents: 1200,
      status: 'pending',
      createdAt: now.toISOString(),
    });

    // Insert analytics events (10 recent, 5 older)
    for (let i = 0; i < 10; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      await db.insert(schema.analyticsEvents).values({
        id: `event-${i}`,
        userId: 'user-1',
        eventType: 'page_view',
        pagePath: '/dashboard',
        source: 'direct',
        sessionId: `sess-${i}`,
        durationMs: 5000,
        createdAt: d.toISOString(),
      });
    }

    // Older events (30-40 days ago)
    for (let i = 0; i < 5; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - 35 - i);
      await db.insert(schema.analyticsEvents).values({
        id: `old-event-${i}`,
        userId: 'user-1',
        eventType: 'page_view',
        pagePath: '/settings',
        source: 'google',
        sessionId: `old-sess-${i}`,
        durationMs: 3000,
        createdAt: d.toISOString(),
      });
    }

    // Audit log entries
    for (let i = 0; i < 5; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      await db.insert(schema.auditLog).values({
        id: `audit-${i}`,
        userId: 'user-1',
        action: 'user.login',
        entityType: 'session',
        createdAt: d.toISOString(),
      });
    }
  });

  it('getMetrics returns commerce-aware KPI metrics', async () => {
    const { getMetrics } = await import('@/services/dashboard.service');
    const result = await getMetrics('30d');
    expect(result.metrics.map((m: { name: string }) => m.name)).toEqual([
      'grossMarketplaceVolume',
      'activeSellers',
      'pendingPayouts',
      'pageViews',
      'totalUsers',
    ]);
  });

  it('getMetrics counts page views for the period', async () => {
    const { getMetrics } = await import('@/services/dashboard.service');
    const result = await getMetrics('7d');
    const viewsMetric = result.metrics.find((m: { name: string }) => m.name === 'pageViews');
    // 7 days should capture ~7 of the 10 recent events
    expect(viewsMetric!.value).toBeGreaterThanOrEqual(7);
  });

  it('getChartData returns labels and datasets', async () => {
    const { getChartData } = await import('@/services/dashboard.service');
    const result = await getChartData('30d');
    expect(result.labels).toBeDefined();
    expect(result.datasets).toHaveLength(1);
    expect(result.datasets[0]!.label).toBe('Page Views');
    expect(result.datasets[0]!.data.length).toBeGreaterThan(0);
  });

  it('getActivity returns items with cursor pagination', async () => {
    const { getActivity } = await import('@/services/dashboard.service');
    const result = await getActivity(3);
    expect(result.items).toHaveLength(3);
    expect(result.meta.hasMore).toBe(true);
    expect(result.meta.nextCursor).toBeDefined();

    // Get next page
    const page2 = await getActivity(3, result.meta.nextCursor);
    expect(page2.items.length).toBe(2);
    expect(page2.meta.hasMore).toBe(false);
  });
});
