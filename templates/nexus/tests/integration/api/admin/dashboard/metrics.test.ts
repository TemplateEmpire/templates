// @vitest-environment node
/**
 * Phase 4 B6 - /api/admin/dashboard/metrics integration tests.
 *
 * Covers permission gate, the four KPI tiles, and the weekly delta logic.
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
  await db.delete(schema.uploads);
  await db.delete(schema.auditLog);
  await db.delete(schema.passwordResets);
  await db.delete(schema.invitationTokens);
  await db.delete(schema.sessions);
  await db.delete(schema.rolePermissions);
  await db.delete(schema.users);
  await db.delete(schema.permissions);
  await db.delete(schema.roles);

  const [adminRole] = await db
    .insert(schema.roles)
    .values({ slug: 'admin', label: 'Admin', isSystem: true, createdAt: now })
    .returning();
  const [viewerRole] = await db
    .insert(schema.roles)
    .values({ slug: 'viewer', label: 'Viewer', isSystem: true, createdAt: now })
    .returning();

  for (const slug of ['audit:read']) {
    const [row] = await db
      .insert(schema.permissions)
      .values({ slug, label: slug, group: 'Audit', createdAt: now })
      .returning();
    await db
      .insert(schema.rolePermissions)
      .values({ roleId: adminRole!.id, permissionId: row!.id, createdAt: now });
  }

  // Admin + viewer
  await db.insert(schema.users).values([
    {
      id: 'admin-1', email: 'admin@example.com', emailVerified: true,
      passwordHash: 'h', name: 'Admin', role: 'admin', roleId: adminRole!.id,
      status: 'active', createdAt: now, updatedAt: now,
    },
    {
      id: 'viewer-1', email: 'viewer@example.com', emailVerified: true,
      passwordHash: 'h', name: 'Viewer', role: 'viewer', roleId: viewerRole!.id,
      status: 'active', createdAt: now, updatedAt: now,
    },
  ]);

  // Three more users, two created in last 7 days, one in prior week.
  const fourDaysAgo = new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString();
  const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();
  await db.insert(schema.users).values([
    {
      id: uuidv4(), email: 'a@example.com', emailVerified: true,
      passwordHash: 'h', name: 'A', role: 'viewer', roleId: viewerRole!.id,
      status: 'active', createdAt: fourDaysAgo, updatedAt: fourDaysAgo,
    },
    {
      id: uuidv4(), email: 'b@example.com', emailVerified: true,
      passwordHash: 'h', name: 'B', role: 'viewer', roleId: viewerRole!.id,
      status: 'active', createdAt: fourDaysAgo, updatedAt: fourDaysAgo,
    },
    {
      id: uuidv4(), email: 'c@example.com', emailVerified: true,
      passwordHash: 'h', name: 'C', role: 'viewer', roleId: viewerRole!.id,
      status: 'active', createdAt: tenDaysAgo, updatedAt: tenDaysAgo,
    },
  ]);

  // Active session (expires in future) + expired session
  const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const past = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  await db.insert(schema.sessions).values([
    {
      id: uuidv4(), userId: 'admin-1', tokenHash: 'tok-1', userAgent: null,
      ipAddress: null, expiresAt: future, createdAt: now,
    },
    {
      id: uuidv4(), userId: 'admin-1', tokenHash: 'tok-2', userAgent: null,
      ipAddress: null, expiresAt: past, createdAt: now,
    },
  ]);

  // 3 audit events in last 24h, 1 in prior 24h
  const halfDay = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString();
  const dayAndHalf = new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString();
  await db.insert(schema.auditLog).values([
    { id: uuidv4(), userId: 'admin-1', action: 'user.login', entityType: null, entityId: null, details: null, ipAddress: null, userAgent: null, createdAt: halfDay },
    { id: uuidv4(), userId: 'admin-1', action: 'user.login', entityType: null, entityId: null, details: null, ipAddress: null, userAgent: null, createdAt: halfDay },
    { id: uuidv4(), userId: 'admin-1', action: 'user.login', entityType: null, entityId: null, details: null, ipAddress: null, userAgent: null, createdAt: halfDay },
    { id: uuidv4(), userId: 'admin-1', action: 'user.login', entityType: null, entityId: null, details: null, ipAddress: null, userAgent: null, createdAt: dayAndHalf },
  ]);

  // Two uploads (1024 + 2048 bytes)
  await db.insert(schema.uploads).values([
    { id: uuidv4(), userId: 'admin-1', filename: 'a.png', mimeType: 'image/png', size: 1024, storageKey: 'k1', storageProvider: 'local', createdAt: now },
    { id: uuidv4(), userId: 'admin-1', filename: 'b.png', mimeType: 'image/png', size: 2048, storageKey: 'k2', storageProvider: 'local', createdAt: now },
  ]);
}

function jsonRequest(url: string) {
  return new Request(url) as unknown as import('next/server').NextRequest;
}

describe('/api/admin/dashboard/metrics', () => {
  beforeEach(async () => {
    await seed();
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  it('GET as admin returns 4 KPI tiles in stable order', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/metrics/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/metrics'));
    expect(res.status).toBe(200);
    const body = await res.json();
    const keys = body.data.metrics.map((m: { key: string }) => m.key);
    expect(keys).toEqual(['total_users', 'active_sessions', 'audit_events_24h', 'storage_used']);
  });

  it('total_users counts non-deleted, with weekly delta', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/metrics/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/metrics'));
    const body = await res.json();
    const tile = body.data.metrics.find((m: { key: string }) => m.key === 'total_users');
    expect(tile.value).toBe(5);
    // admin + viewer + A + B -> 4 in last 7d; C -> 1 in prior 7d -> delta = 3
    expect(tile.delta).toBe(3);
    expect(tile.direction).toBe('up');
  });

  it('active_sessions counts only future-expiry rows', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/metrics/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/metrics'));
    const body = await res.json();
    const tile = body.data.metrics.find((m: { key: string }) => m.key === 'active_sessions');
    expect(tile.value).toBe(1);
  });

  it('audit_events_24h counts last 24h with prior-24h delta', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/metrics/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/metrics'));
    const body = await res.json();
    const tile = body.data.metrics.find((m: { key: string }) => m.key === 'audit_events_24h');
    expect(tile.value).toBe(3);
    expect(tile.delta).toBe(2); // 3 today - 1 yesterday
  });

  it('storage_used sums upload sizes', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/metrics/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/metrics'));
    const body = await res.json();
    const tile = body.data.metrics.find((m: { key: string }) => m.key === 'storage_used');
    expect(tile.value).toBe(3072);
    expect(tile.formatted).toMatch(/KB/);
  });

  it('viewer without audit:read is rejected with 403', async () => {
    sessionRef.current = { userId: 'viewer-1', role: 'viewer' };
    const { GET } = await import('@/app/api/admin/dashboard/metrics/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/metrics'));
    expect(res.status).toBe(403);
  });
});

