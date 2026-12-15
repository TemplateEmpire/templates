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

describe('dashboard service', () => {
  beforeEach(async () => {
    // Clear tables
    await db.delete(schema.analyticsEvents);
    await db.delete(schema.auditLog);
    await db.delete(schema.notifications);
    await db.delete(schema.apiKeys);
    await db.delete(schema.subscriptions);
    await db.delete(schema.plans);
    await db.delete(schema.users);

    // Seed test data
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

    await db.insert(schema.plans).values({
      id: 'plan-pro',
      name: 'Pro',
      slug: 'pro',
      priceMonthlyCents: 2900,
      priceAnnualCents: 29000,
      features: ['Projects', 'API keys'],
      limits: { apiKeys: 10 },
      sortOrder: 1,
      active: true,
      createdAt: new Date().toISOString(),
    });

    await db.insert(schema.subscriptions).values({
      id: 'sub-1',
      userId: 'user-1',
      planId: 'plan-pro',
      status: 'active',
      currentPeriodStart: new Date().toISOString(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await db.insert(schema.apiKeys).values({
      id: 'key-1',
      userId: 'user-1',
      name: 'Test key',
      keyPrefix: 'app_live_abc',
      keyHash: 'hash',
      createdAt: new Date().toISOString(),
    });

    // Insert analytics events (10 recent, 5 older)
    const now = new Date();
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
        action: i === 0 ? 'user.profile.update' : 'user.login',
        entityType: 'session',
        createdAt: d.toISOString(),
      });
    }
  });

  it('getMetrics returns 4 KPI metrics', async () => {
    const { getMetrics } = await import('@/services/dashboard.service');
    const result = await getMetrics('30d');
    expect(result.metrics).toHaveLength(4);
    expect(result.metrics.map((m: { name: string }) => m.name)).toEqual([
      'totalRevenue',
      'activeSubscriptions',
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

  it('getMetrics excludes soft-deleted users from totals', async () => {
    await db.insert(schema.users).values({
      id: 'user-deleted',
      email: 'deleted@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Deleted',
      role: 'user',
      deletedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const { getMetrics } = await import('@/services/dashboard.service');
    const result = await getMetrics('30d');
    const totalUsers = result.metrics.find((m: { name: string }) => m.name === 'totalUsers');

    expect(totalUsers?.value).toBe(1);

    await db.delete(schema.users).where(eq(schema.users.id, 'user-deleted'));
  });

  it('getChartData returns labels and datasets', async () => {
    const { getChartData } = await import('@/services/dashboard.service');
    const result = await getChartData('30d');
    expect(result.labels).toBeDefined();
    expect(result.datasets).toHaveLength(1);
    expect(result.datasets[0]!.label).toBe('Page Views');
    expect(result.datasets[0]!.data.length).toBeGreaterThan(0);
  });

  it('getUserSummary returns user-scoped dashboard metrics and chart data', async () => {
    const { getUserSummary } = await import('@/services/dashboard.service');

    const result = await getUserSummary('user-1', '30d');

    expect(result.plan).toMatchObject({ name: 'Pro', slug: 'pro' });
    expect(result.subscription?.status).toBe('active');
    expect(result.apiKeyCount).toBe(1);
    expect(result.metrics.map((m) => m.name)).toEqual(['pageViews', 'apiKeys', 'recentActivity']);
    expect(result.metrics[0]!.value).toBeGreaterThanOrEqual(10);
    expect(result.chart.datasets[0]!.label).toBe('Page Views');
    expect(result.chart.labels.length).toBeGreaterThan(0);
    expect(result.recentActivity).toHaveLength(5);
    expect(result.recentActivity[0]).toMatchObject({
      action: 'user.profile.update',
      description: 'Profile updated',
    });
  });

  it('getActivity returns items with cursor pagination', async () => {
    const { getActivity } = await import('@/services/dashboard.service');
    const result = await getActivity(3);
    expect(result.items).toHaveLength(3);
    expect(result.items[0]).toMatchObject({
      action: 'user.profile.update',
      description: 'Profile updated',
    });
    expect(result.meta.hasMore).toBe(true);
    expect(result.meta.nextCursor).toBeDefined();

    // Get next page
    const page2 = await getActivity(3, result.meta.nextCursor);
    expect(page2.items.length).toBe(2);
    expect(page2.meta.hasMore).toBe(false);
  });

  it('getActivity rejects malformed cursors instead of replaying page one', async () => {
    const { getActivity } = await import('@/services/dashboard.service');

    await expect(getActivity(3, 'not-a-composite-cursor')).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      statusCode: 400,
    });
  });
});
