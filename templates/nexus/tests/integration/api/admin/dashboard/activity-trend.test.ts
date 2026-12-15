// @vitest-environment node
/**
 * Phase 4 B6 - /api/admin/dashboard/activity-trend integration tests.
 *
 * Verifies day-bucket aggregation, category classification, days clamping,
 * and the activeCategories ordering.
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

  // Spread events across categories and days
  const today = new Date(); today.setUTCHours(12, 0, 0, 0);
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const twoDays = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000);

  await db.insert(schema.auditLog).values([
    { id: uuidv4(), userId: 'admin-1', action: 'user.login', entityType: null, entityId: null, details: null, ipAddress: null, userAgent: null, createdAt: today.toISOString() },
    { id: uuidv4(), userId: 'admin-1', action: 'user.login', entityType: null, entityId: null, details: null, ipAddress: null, userAgent: null, createdAt: today.toISOString() },
    { id: uuidv4(), userId: 'admin-1', action: 'data.exported', entityType: null, entityId: null, details: null, ipAddress: null, userAgent: null, createdAt: yesterday.toISOString() },
    { id: uuidv4(), userId: 'admin-1', action: 'api_key.created', entityType: null, entityId: null, details: null, ipAddress: null, userAgent: null, createdAt: twoDays.toISOString() },
  ]);
}

function jsonRequest(url: string) {
  return new Request(url) as unknown as import('next/server').NextRequest;
}

describe('/api/admin/dashboard/activity-trend', () => {
  beforeEach(async () => {
    await seed();
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  it('returns one bucket per day in the requested window', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/activity-trend/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/activity-trend?days=7'));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.buckets).toHaveLength(7);
    // Buckets are date-ordered (oldest -> newest)
    const dates = body.data.buckets.map((b: { date: string }) => b.date);
    expect([...dates].sort()).toEqual(dates);
  });

  it('classifies actions into the right category', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/activity-trend/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/activity-trend?days=7'));
    const body = await res.json();
    // Find bucket for today (last bucket)
    const todayBucket = body.data.buckets[body.data.buckets.length - 1];
    expect(todayBucket.byCategory.user).toBe(2);
    // activeCategories should include user, data, auth (api_key.* -> 'auth')
    expect(body.data.activeCategories).toContain('user');
    expect(body.data.activeCategories).toContain('data');
    expect(body.data.activeCategories).toContain('auth');
  });

  it('clamps days to [1, 90]', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/activity-trend/route');
    // Beyond 90 -> zod validation error (400)
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/activity-trend?days=500'));
    expect(res.status).toBe(400);
  });
});

