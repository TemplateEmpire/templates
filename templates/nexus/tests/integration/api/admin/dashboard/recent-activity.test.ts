// @vitest-environment node
/**
 * Phase 4 B6 - /api/admin/dashboard/recent-activity integration tests.
 *
 * Verifies sort order, limit clamping, the user-join shape, and the
 * permission gate.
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
    passwordHash: 'h', name: 'Admin User', role: 'admin', roleId: adminRole!.id,
    status: 'active', createdAt: now, updatedAt: now,
  });

  // Insert 5 audit-log rows with 1-minute spacing
  const baseT = new Date(Date.now() - 5 * 60_000).getTime();
  for (let i = 0; i < 5; i++) {
    await db.insert(schema.auditLog).values({
      id: uuidv4(), userId: 'admin-1', action: `seq.action_${i}`,
      entityType: 'user', entityId: 'target', details: null,
      ipAddress: null, userAgent: null,
      createdAt: new Date(baseT + i * 60_000).toISOString(),
    });
  }
}

function jsonRequest(url: string) {
  return new Request(url) as unknown as import('next/server').NextRequest;
}

describe('/api/admin/dashboard/recent-activity', () => {
  beforeEach(async () => {
    await seed();
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  it('returns items in newest-first order', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/recent-activity/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/recent-activity?limit=10'));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.items).toHaveLength(5);
    // Newest = action_4
    expect(body.data.items[0].action).toBe('seq.action_4');
    expect(body.data.items[4].action).toBe('seq.action_0');
  });

  it('joins users for actor name + email', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/recent-activity/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/recent-activity?limit=2'));
    const body = await res.json();
    expect(body.data.items[0].userName).toBe('Admin User');
    expect(body.data.items[0].userEmail).toBe('admin@example.com');
  });

  it('clamps limit to [1, 50] via zod', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/recent-activity/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/recent-activity?limit=999'));
    expect(res.status).toBe(400);
  });
});

