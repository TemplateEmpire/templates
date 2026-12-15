// @vitest-environment node
/**
 * Phase 4 B6 - /api/admin/dashboard/action-breakdown integration tests.
 *
 * Verifies top-N selection, the 'other' bucket aggregation, share totals,
 * and ordering.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const s = await import('@/lib/db/schema');
  const pathMod = await import('path');
  const client = new PGlite();
  const testDb = drizzle(client, { schema: s });
  await migrate(testDb, {
    migrationsFolder: pathMod.resolve(process.cwd(), 'src/lib/db/migrations'),
  });
  return { db: testDb };
});

const sessionRef: { current: { userId: string; role: string } } = {
  current: { userId: 'admin-1', role: 'admin' },
};

vi.mock('@/lib/auth/get-session', () => ({
  getSession: vi.fn(async () => sessionRef.current),
  requireSession: vi.fn(async () => sessionRef.current),
  requireAdmin: vi.fn(async () => sessionRef.current),
}));

vi.mock('@/lib/rate-limit', async () => {
  const actual = await vi.importActual<typeof import('@/lib/rate-limit')>('@/lib/rate-limit');
  return { ...actual, rateLimitResponse: vi.fn(async () => null) };
});

import { db } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

async function seed() {
  const now = new Date().toISOString();
  await db.delete(schema.auditLog);
  await db.delete(schema.rolePermissions);
  await db.delete(schema.users);
  await db.delete(schema.permissions);
  await db.delete(schema.roles);

  const [adminRole] = await db
    .insert(schema.roles)
    .values({ slug: 'admin', label: 'Admin', isSystem: true, createdAt: now })
    .returning();
  const [perm] = await db
    .insert(schema.permissions)
    .values({ slug: 'audit:read', label: 'audit:read', group: 'Audit', createdAt: now })
    .returning();
  await db
    .insert(schema.rolePermissions)
    .values({ roleId: adminRole!.id, permissionId: perm!.id, createdAt: now });

  await db.insert(schema.users).values({
    id: 'admin-1', email: 'admin@example.com', emailVerified: true,
    passwordHash: 'h', name: 'Admin', role: 'admin', roleId: adminRole!.id,
    status: 'active', createdAt: now, updatedAt: now,
  });

  // Build a deliberate top-N + tail distribution.
  // 10 distinct actions, with descending counts: 10, 9, 8, ..., 1
  const rows: Array<typeof schema.auditLog.$inferInsert> = [];
  const baseT = new Date(Date.now() - 24 * 60 * 60 * 1000).getTime();
  for (let i = 0; i < 10; i++) {
    const action = `synthetic.action_${i}`;
    const count = 10 - i;
    for (let j = 0; j < count; j++) {
      rows.push({
        id: uuidv4(), userId: 'admin-1', action,
        entityType: null, entityId: null, details: null,
        ipAddress: null, userAgent: null,
        createdAt: new Date(baseT + i * 1000 + j).toISOString(),
      });
    }
  }
  await db.insert(schema.auditLog).values(rows);
}

function jsonRequest(url: string) {
  return new Request(url) as unknown as import('next/server').NextRequest;
}

describe('/api/admin/dashboard/action-breakdown', () => {
  beforeEach(async () => {
    await seed();
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  it('returns top-8 actions plus an "other" bucket with the tail', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/action-breakdown/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/action-breakdown?days=7&topN=8'));
    expect(res.status).toBe(200);
    const body = await res.json();
    // 8 named + 1 'other'
    expect(body.data.rows).toHaveLength(9);
    const last = body.data.rows[body.data.rows.length - 1];
    expect(last.action).toBe('other');
    // tail = action_8 (count 2) + action_9 (count 1) = 3
    expect(last.count).toBe(3);
  });

  it('rows are sorted by count descending', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/action-breakdown/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/action-breakdown?days=7&topN=8'));
    const body = await res.json();
    const counts = body.data.rows
      .filter((r: { action: string }) => r.action !== 'other')
      .map((r: { count: number }) => r.count);
    const sorted = [...counts].sort((a, b) => b - a);
    expect(counts).toEqual(sorted);
  });

  it('total equals sum of all rows including the tail', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/action-breakdown/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/action-breakdown?days=7&topN=8'));
    const body = await res.json();
    // Sum of 1..10 = 55
    expect(body.data.total).toBe(55);
  });
});

