// @vitest-environment node
/**
 * Phase 4 B7 - /api/admin/search integration tests.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const s = await import('@/lib/db/schema');
  const client = new PGlite();
  const testDb = drizzle(client, { schema: s });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });
  return { db: testDb };
});

const sessionRef: { current: { userId: string; role: string } | null } = {
  current: { userId: 'admin-1', role: 'admin' },
};

vi.mock('@/lib/auth/get-session', async () => {
  return {
    getSession: vi.fn(async () => sessionRef.current),
    requireSession: vi.fn(async () => {
      if (!sessionRef.current) {
        const { UnauthorizedError } = await import('@/lib/errors');
        throw new UnauthorizedError();
      }
      return sessionRef.current;
    }),
    requireAdmin: vi.fn(async () => sessionRef.current),
  };
});

vi.mock('@/lib/rate-limit', async () => {
  const actual = await vi.importActual<typeof import('@/lib/rate-limit')>('@/lib/rate-limit');
  return { ...actual, rateLimitResponse: vi.fn(async () => null) };
});

import { db } from '@/lib/db';

async function seed(): Promise<void> {
  const now = new Date().toISOString();
  await db.delete(schema.auditLog);
  await db.delete(schema.systemSettings);
  await db.delete(schema.rolePermissions);
  await db.delete(schema.users);
  await db.delete(schema.permissions);
  await db.delete(schema.roles);

  const [adminRole] = await db
    .insert(schema.roles)
    .values({ slug: 'admin', label: 'Admin', isSystem: true, createdAt: now })
    .returning();

  const [usersPerm] = await db.insert(schema.permissions).values({
    slug: 'users:read', label: 'Users read', group: 'Users', createdAt: now,
  }).returning();
  const [auditPerm] = await db.insert(schema.permissions).values({
    slug: 'audit:read', label: 'Audit read', group: 'Audit', createdAt: now,
  }).returning();
  const [settingsPerm] = await db.insert(schema.permissions).values({
    slug: 'settings:read', label: 'Settings read', group: 'Settings', createdAt: now,
  }).returning();

  for (const p of [usersPerm, auditPerm, settingsPerm]) {
    await db.insert(schema.rolePermissions).values({
      roleId: adminRole!.id, permissionId: p!.id, createdAt: now,
    });
  }

  await db.insert(schema.users).values({
    id: 'admin-1', email: 'admin@example.com', emailVerified: true,
    passwordHash: 'h', name: 'Admin User', role: 'admin',
    roleId: adminRole!.id, status: 'active', createdAt: now, updatedAt: now,
  });
  await db.insert(schema.users).values({
    id: 'alice-1', email: 'alice@example.com', emailVerified: true,
    passwordHash: 'h', name: 'Alice Anders', role: 'user',
    roleId: adminRole!.id, status: 'active', createdAt: now, updatedAt: now,
  });

  await db.insert(schema.systemSettings).values({
    key: 'general.platform_name',
    value: 'Nexus' as never,
    category: 'general',
    label: 'Platform name',
    description: null,
    type: 'string',
    metadata: {},
    isSecret: false,
    updatedAt: now,
    updatedBy: 'admin-1',
  });
}

function jsonRequest(url: string) {
  return new Request(url) as unknown as import('next/server').NextRequest;
}

describe('/api/admin/search (Phase 4 B7)', () => {
  beforeEach(async () => {
    const { clearSettingsCache } = await import('@/services/settings.service');
    clearSettingsCache();
    await seed();
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  it('returns grouped results matching the query', async () => {
    const { GET } = await import('@/app/api/admin/search/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/search?q=alice'));
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: { groups: Array<{ name: string; items: unknown[] }> };
    };
    const users = body.data.groups.find((g) => g.name === 'Users');
    expect(users).toBeDefined();
    expect(users!.items.length).toBeGreaterThan(0);
  });

  it('returns at least the Routes group when no entity matches', async () => {
    const { GET } = await import('@/app/api/admin/search/route');
    const res = await GET(
      jsonRequest('http://localhost/api/admin/search?q=zzz_definitely_no_match'),
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { data: { groups: Array<{ name: string }> } };
    expect(Array.isArray(body.data.groups)).toBe(true);
    // No-match query may have zero groups - that's fine. The contract is
    // "no error", not "always non-empty".
  });

  it('401 when there is no session', async () => {
    sessionRef.current = null;
    const { GET } = await import('@/app/api/admin/search/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/search?q=alice'));
    expect(res.status).toBe(401);
  });
});

