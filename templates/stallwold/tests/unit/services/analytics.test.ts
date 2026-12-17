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
          pagePath: j === 0 ? '/dashboard' : j === 1 ? '/settings' : '/marketplace',
          source,
          sessionId: `sess-${day}-${j}`,
          durationMs: 3000 + day * 100,
          createdAt: d.toISOString(),
        });
      }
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
    expect(total).toBe(45); // 15 days * 3 sources
  });

  it('getPages returns pages with view counts', async () => {
    const { getPages } = await import('@/services/analytics.service');
    const result = await getPages('30d', 'views', 'desc', 1, 10);
    expect(result.pages.length).toBe(3); // /dashboard, /settings, /marketplace
    // Each page has 15 views (one per day)
    expect(result.pages[0]!.views).toBe(15);
  });

  it('exportCsv returns valid CSV string', async () => {
    const { exportCsv } = await import('@/services/analytics.service');
    const csv = await exportCsv('30d', 10_000);
    const lines = csv.trim().split('\n');
    expect(lines[0]).toContain('event_type');
    expect(lines[0]).toContain('page_path');
    expect(lines.length).toBe(46); // header + 45 events
  });
});
