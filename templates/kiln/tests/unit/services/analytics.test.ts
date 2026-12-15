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

describe('analytics service', () => {
  function customRange(daysBack: number) {
    const start = new Date();
    start.setUTCDate(start.getUTCDate() - daysBack);
    start.setUTCHours(0, 0, 0, 0);

    const end = new Date();
    end.setUTCHours(23, 59, 59, 999);

    return { start: start.toISOString(), end: end.toISOString() };
  }

  beforeEach(async () => {
    await db.delete(schema.analyticsEvents);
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

    await db.insert(schema.users).values({
      id: 'user-2',
      email: 'other@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Other',
      role: 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    // Insert events over last 30 days
    const now = new Date();
    for (let day = 0; day < 15; day++) {
      const d = new Date(now);
      d.setDate(d.getDate() - day);
      // 3 events per day from different sources
      for (const [j, source] of ['direct', 'google', 'twitter'].entries()) {
        await db.insert(schema.analyticsEvents).values({
          id: `ev-${day}-${j}`,
          userId: 'user-1',
          eventType: 'page_view',
          pagePath: j === 0 ? '/dashboard' : j === 1 ? '/settings' : '/billing',
          source,
          sessionId: `sess-${day}-${j}`,
          durationMs: 3000 + day * 100,
          createdAt: d.toISOString(),
        });
      }
    }

    await db.insert(schema.analyticsEvents).values({
      id: 'ev-click-not-traffic',
      userId: 'user-1',
      eventType: 'button_click',
      pagePath: '/dashboard',
      source: 'partner',
      sessionId: 'sess-click-not-traffic',
      durationMs: 500,
      createdAt: now.toISOString(),
    });

    for (let i = 0; i < 4; i++) {
      await db.insert(schema.analyticsEvents).values({
        id: `other-ev-${i}`,
        userId: 'user-2',
        eventType: 'page_view',
        pagePath: '/other',
        source: 'direct',
        sessionId: `other-sess-${i}`,
        durationMs: 1000,
        createdAt: now.toISOString(),
      });
    }

    for (let i = 0; i < 3; i++) {
      await db.insert(schema.analyticsEvents).values({
        id: `anonymous-ev-${i}`,
        userId: null,
        eventType: 'page_view',
        pagePath: '/pricing',
        source: 'direct',
        sessionId: `anon-sess-${i}`,
        durationMs: 1000,
        createdAt: now.toISOString(),
      });
    }
  });

  it('getOverview returns metrics with previous period', async () => {
    const { getOverview } = await import('@/services/analytics.service');
    const result = await getOverview('30d');
    expect(result.pageViews).toBeGreaterThan(0);
    expect(result.uniqueVisitors).toBeGreaterThan(0);
    expect(result.sessions).toBeGreaterThan(0);
    expect(result.previousPeriod).toBeDefined();
  });

  it('getSources returns grouped sources', async () => {
    const { getSources } = await import('@/services/analytics.service');
    const result = await getSources('30d');
    expect(result.sources.length).toBeGreaterThanOrEqual(3);
    const total = result.sources.reduce((s: number, r: { visits: number }) => s + r.visits, 0);
    expect(total).toBe(52); // user-1 traffic plus four user-2 events plus anonymous traffic
    expect(result.sources.map((source: { name: string }) => source.name)).not.toContain('partner');
  });

  it('getSources honours custom date ranges', async () => {
    const { getSources } = await import('@/services/analytics.service');
    const range = customRange(4);
    const result = await getSources('custom', range.start, range.end);
    const total = result.sources.reduce((s: number, r: { visits: number }) => s + r.visits, 0);
    expect(total).toBe(22);
  });

  it('analytics methods can scope results to a single user', async () => {
    const { getOverview, getSources, getPages, exportCsv } =
      await import('@/services/analytics.service');

    const overview = await getOverview('30d', undefined, undefined, { userId: 'user-1' });
    expect(overview.pageViews).toBe(45);
    expect(overview.uniqueVisitors).toBe(45);

    const sources = await getSources('30d', undefined, undefined, { userId: 'user-1' });
    expect(sources.sources.reduce((sum, source) => sum + source.visits, 0)).toBe(45);

    const pages = await getPages('30d', 'views', 'desc', 1, 10, undefined, undefined, {
      userId: 'user-1',
    });
    expect(pages.pages.map((page) => page.path)).not.toContain('/other');
    expect(pages.pages.find((page) => page.path === '/dashboard')?.uniqueVisitors).toBe(15);

    const pagesByVisitors = await getPages(
      '30d',
      'visitors',
      'desc',
      1,
      10,
      undefined,
      undefined,
      { userId: 'user-1' },
    );
    expect(pagesByVisitors.pages[0]?.uniqueVisitors).toBe(15);

    const csv = await exportCsv('30d', 10_000, undefined, undefined, { userId: 'user-1' });
    expect(csv).not.toContain('/other');
  });

  it('getPages returns pages with view counts', async () => {
    const { getPages } = await import('@/services/analytics.service');
    const result = await getPages('30d', 'views', 'desc', 1, 10);
    expect(result.pages.length).toBe(5); // /dashboard, /settings, /billing, /other, /pricing
    expect(result.pages[0]!.views).toBe(15);
  });

  it('getPages honours custom date ranges', async () => {
    const { getPages } = await import('@/services/analytics.service');
    const range = customRange(4);
    const result = await getPages('custom', 'views', 'desc', 1, 10, range.start, range.end);
    expect(result.pages).toHaveLength(5);
    expect(result.pages[0]!.views).toBe(5);
  });

  it('exportCsv returns valid CSV string', async () => {
    const { exportCsv } = await import('@/services/analytics.service');
    const csv = await exportCsv('30d', 10_000);
    const lines = csv.trim().split('\n');
    expect(lines[0]).toContain('event_type');
    expect(lines[0]).toContain('page_path');
    expect(lines.length).toBe(54); // header + 52 page views + 1 non-page-view event
  });

  it('exportCsv honours custom date ranges', async () => {
    const { exportCsv } = await import('@/services/analytics.service');
    const range = customRange(4);
    const csv = await exportCsv('custom', 10_000, range.start, range.end);
    const lines = csv.trim().split('\n');
    expect(lines.length).toBe(24);
  });
});
