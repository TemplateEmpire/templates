// @vitest-environment node
/**
 * Phase 4 B5 - /api/admin/audit-log/list integration tests.
 *
 * Covers permission gate, multi-action filter, entity scope, date-range
 * widening, search across user name/email, and the DataTable response shape.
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

interface SeededIds {
  adminRoleId: string;
  viewerRoleId: string;
  alice: string;
  bob: string;
}

async function seed(): Promise<SeededIds> {
  const now = new Date().toISOString();
  await db.delete(schema.auditLog);
  await db.delete(schema.passwordResets);
  await db.delete(schema.invitationTokens);
  await db.delete(schema.sessions);
  await db.delete(schema.rolePermissions);
  await db.delete(schema.users);
  await db.delete(schema.permissions);
  await db.delete(schema.roles);

  const [adminRole] = await db.insert(schema.roles)
    .values({ slug: 'admin', label: 'Admin', isSystem: true, createdAt: now })
    .returning();
  const [viewerRole] = await db.insert(schema.roles)
    .values({ slug: 'viewer', label: 'Viewer', isSystem: true, createdAt: now })
    .returning();

  const adminPerms = ['audit:read', 'audit:export'];
  const viewerPerms: string[] = [];
  const permIdBySlug = new Map<string, string>();
  for (const slug of [...adminPerms, ...viewerPerms]) {
    if (permIdBySlug.has(slug)) continue;
    const [row] = await db.insert(schema.permissions)
      .values({ slug, label: slug, group: 'Audit', createdAt: now })
      .returning();
    permIdBySlug.set(slug, row!.id);
  }
  for (const slug of adminPerms) {
    await db.insert(schema.rolePermissions).values({
      roleId: adminRole!.id, permissionId: permIdBySlug.get(slug)!, createdAt: now,
    });
  }

  const alice = uuidv4();
  const bob = uuidv4();
  await db.insert(schema.users).values([
    {
      id: 'admin-1', email: 'admin@example.com', emailVerified: true,
      passwordHash: 'hash', name: 'Admin One', role: 'admin', roleId: adminRole!.id,
      status: 'active', createdAt: now, updatedAt: now,
    },
    {
      id: 'viewer-1', email: 'viewer@example.com', emailVerified: true,
      passwordHash: 'hash', name: 'Viewer One', role: 'viewer', roleId: viewerRole!.id,
      status: 'active', createdAt: now, updatedAt: now,
    },
    {
      id: alice, email: 'alice@example.com', emailVerified: true,
      passwordHash: 'hash', name: 'Alice Anders', role: 'editor', roleId: null,
      status: 'active', createdAt: now, updatedAt: now,
    },
    {
      id: bob, email: 'bob@example.com', emailVerified: true,
      passwordHash: 'hash', name: 'Bob Brown', role: 'editor', roleId: null,
      status: 'active', createdAt: now, updatedAt: now,
    },
  ]);

  // Three audit-log entries spanning the user/data namespaces, plus an
  // entity-scoped row for the alice user.
  const baseT = new Date('2026-04-01T10:00:00Z').getTime();
  await db.insert(schema.auditLog).values([
    {
      id: uuidv4(), userId: 'admin-1', action: 'user.role_changed',
      entityType: 'user', entityId: alice, details: JSON.stringify({ from: 'viewer', to: 'editor' }),
      ipAddress: '10.0.0.1', userAgent: null,
      createdAt: new Date(baseT).toISOString(),
    },
    {
      id: uuidv4(), userId: 'admin-1', action: 'data.exported',
      entityType: 'users', entityId: null, details: JSON.stringify({ format: 'csv', rowCount: 12 }),
      ipAddress: '10.0.0.1', userAgent: null,
      createdAt: new Date(baseT + 60_000).toISOString(),
    },
    {
      id: uuidv4(), userId: alice, action: 'user.login',
      entityType: 'user', entityId: alice, details: null,
      ipAddress: '10.0.0.5', userAgent: null,
      createdAt: new Date(baseT + 120_000).toISOString(),
    },
  ]);

  return {
    adminRoleId: adminRole!.id,
    viewerRoleId: viewerRole!.id,
    alice,
    bob,
  };
}

function jsonRequest(url: string, init?: RequestInit) {
  return new Request(url, init) as unknown as import('next/server').NextRequest;
}

describe('/api/admin/audit-log/list (Phase 4 B5)', () => {
  let ids: SeededIds;

  beforeEach(async () => {
    ids = await seed();
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  it('GET as admin returns all rows in DataTable shape, sorted desc by createdAt', async () => {
    const { GET } = await import('@/app/api/admin/audit-log/list/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/audit-log/list'));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.items).toHaveLength(3);
    expect(body.data.meta.total).toBe(3);
    // newest first -> user.login
    expect(body.data.items[0].action).toBe('user.login');
    // userName joined from users table
    expect(body.data.items[0].userName).toBe('Alice Anders');
    expect(body.data.items[0].userEmail).toBe('alice@example.com');
  });

  it('GET as viewer without audit:read -> 403', async () => {
    sessionRef.current = { userId: 'viewer-1', role: 'viewer' };
    const { GET } = await import('@/app/api/admin/audit-log/list/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/audit-log/list'));
    expect(res.status).toBe(403);
  });

  it('GET ?actions=user.login,data.exported filters to those slugs only', async () => {
    const { GET } = await import('@/app/api/admin/audit-log/list/route');
    const res = await GET(
      jsonRequest('http://localhost/api/admin/audit-log/list?actions=user.login,data.exported'),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.items).toHaveLength(2);
    const actions = body.data.items.map((i: { action: string }) => i.action).sort();
    expect(actions).toEqual(['data.exported', 'user.login']);
  });

  it('GET ?entityType=user&entityId=<alice> returns only alice-scoped rows', async () => {
    const { GET } = await import('@/app/api/admin/audit-log/list/route');
    const res = await GET(
      jsonRequest(
        `http://localhost/api/admin/audit-log/list?entityType=user&entityId=${ids.alice}`,
      ),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.items).toHaveLength(2); // role_changed + login
    for (const item of body.data.items) {
      expect(item.entityId).toBe(ids.alice);
    }
  });

  it('GET ?from=<future-date> returns empty result (date widening to start-of-day)', async () => {
    const { GET } = await import('@/app/api/admin/audit-log/list/route');
    const res = await GET(
      jsonRequest('http://localhost/api/admin/audit-log/list?from=2099-01-01'),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.items).toHaveLength(0);
    expect(body.data.meta.total).toBe(0);
  });

  it('GET ?search=Alice surfaces the rows where the actor is Alice', async () => {
    const { GET } = await import('@/app/api/admin/audit-log/list/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/audit-log/list?search=Alice'));
    expect(res.status).toBe(200);
    const body = await res.json();
    // Alice is the actor on user.login only.
    expect(body.data.items).toHaveLength(1);
    expect(body.data.items[0].action).toBe('user.login');
  });
});

