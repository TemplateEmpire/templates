// @vitest-environment node
/**
 * Phase 4 B2 - /api/admin/users/* integration tests.
 *
 * Mocks the Phase 3 RBAC seeding so we can drive the route handlers as either
 * an admin or an editor and assert permission gates behave correctly.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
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

const ADMIN_PERMS = [
  'users:read', 'users:write', 'users:delete', 'users:invite',
  'roles:read', 'roles:assign',
  'data:read', 'data:write', 'data:delete', 'data:export', 'data:import',
  'settings:read', 'settings:write',
  'audit:read', 'audit:export',
  'security:read', 'security:force-logout',
];
const EDITOR_PERMS = ['users:read', 'roles:read', 'data:read', 'data:write', 'data:export', 'audit:read'];
const VIEWER_PERMS = ['users:read', 'roles:read', 'data:read', 'audit:read'];

const PERM_GROUP_BY_SLUG: Record<string, string> = {
  'users:read': 'Users', 'users:write': 'Users', 'users:delete': 'Users', 'users:invite': 'Users',
  'roles:read': 'Roles', 'roles:assign': 'Roles',
  'data:read': 'Data', 'data:write': 'Data', 'data:delete': 'Data', 'data:export': 'Data', 'data:import': 'Data',
  'settings:read': 'Settings', 'settings:write': 'Settings',
  'audit:read': 'Audit', 'audit:export': 'Audit',
  'security:read': 'Security', 'security:force-logout': 'Security',
};

interface SeededIds {
  adminRoleId: string;
  editorRoleId: string;
  viewerRoleId: string;
}

async function seedRbac(): Promise<SeededIds> {
  const now = new Date().toISOString();
  await db.delete(schema.auditLog);
  await db.delete(schema.passwordResets);
  await db.delete(schema.invitationTokens);
  await db.delete(schema.sessions);
  await db.delete(schema.rolePermissions);
  await db.delete(schema.users);
  await db.delete(schema.permissions);
  await db.delete(schema.roles);

  const [adminRole] = await db.insert(schema.roles).values({
    slug: 'admin', label: 'Admin', isSystem: true, createdAt: now,
  }).returning();
  const [editorRole] = await db.insert(schema.roles).values({
    slug: 'editor', label: 'Editor', isSystem: true, createdAt: now,
  }).returning();
  const [viewerRole] = await db.insert(schema.roles).values({
    slug: 'viewer', label: 'Viewer', isSystem: true, createdAt: now,
  }).returning();

  const permIdBySlug = new Map<string, string>();
  for (const slug of ADMIN_PERMS) {
    const [row] = await db.insert(schema.permissions).values({
      slug, label: slug, group: PERM_GROUP_BY_SLUG[slug]!, createdAt: now,
    }).returning();
    permIdBySlug.set(slug, row!.id);
  }

  async function attach(roleId: string, slugs: string[]): Promise<void> {
    for (const slug of slugs) {
      await db.insert(schema.rolePermissions).values({
        roleId, permissionId: permIdBySlug.get(slug)!, createdAt: now,
      });
    }
  }
  await attach(adminRole!.id, ADMIN_PERMS);
  await attach(editorRole!.id, EDITOR_PERMS);
  await attach(viewerRole!.id, VIEWER_PERMS);

  return {
    adminRoleId: adminRole!.id,
    editorRoleId: editorRole!.id,
    viewerRoleId: viewerRole!.id,
  };
}

async function insertUser(
  id: string,
  email: string,
  legacyRole: string,
  roleId: string | null,
  status: 'active' | 'pending' | 'suspended' = 'active',
): Promise<void> {
  const now = new Date().toISOString();
  await db.insert(schema.users).values({
    id, email, emailVerified: true, passwordHash: 'hash',
    name: id, role: legacyRole, roleId, status,
    createdAt: now, updatedAt: now,
  });
}

function jsonRequest(url: string, init?: RequestInit) {
  return new Request(url, init) as unknown as import('next/server').NextRequest;
}

describe('/api/admin/users/* (Phase 4 B2)', () => {
  let ids: SeededIds;

  beforeEach(async () => {
    ids = await seedRbac();
    await insertUser('admin-1', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('editor-1', 'editor@example.com', 'editor', ids.editorRoleId);
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  it('POST /api/admin/users/invite as admin -> 201 + creates pending user', async () => {
    const { POST } = await import('@/app/api/admin/users/invite/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'new@example.com', name: 'New', roleSlug: 'viewer' }),
      }),
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.data.userId).toBeTruthy();

    const [created] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'new@example.com'));
    expect(created?.status).toBe('pending');
  });

  it('POST /api/admin/users/invite as editor -> 403', async () => {
    sessionRef.current = { userId: 'editor-1', role: 'editor' };
    const { POST } = await import('@/app/api/admin/users/invite/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'blocked@example.com', roleSlug: 'viewer' }),
      }),
    );
    expect(res.status).toBe(403);
  });

  it('PATCH /api/admin/users/[id] role change as admin -> 200 + audit row + legacy varchar', async () => {
    await insertUser('target-1', 'target1@example.com', 'viewer', ids.viewerRoleId);
    const { PATCH } = await import('@/app/api/admin/users/[id]/route');
    const res = await PATCH(
      jsonRequest('http://localhost/api/admin/users/target-1', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleSlug: 'editor' }),
      }),
      { params: Promise.resolve({ id: 'target-1' }) },
    );
    expect(res.status).toBe(200);

    const [row] = await db.select().from(schema.users).where(eq(schema.users.id, 'target-1'));
    expect(row?.role).toBe('editor');
    expect(row?.roleId).toBe(ids.editorRoleId);

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'user.role_changed'));
    expect(audits).toHaveLength(1);
  });

  it('PATCH /api/admin/users/[id] as editor -> 403', async () => {
    sessionRef.current = { userId: 'editor-1', role: 'editor' };
    await insertUser('target-2', 'target2@example.com', 'viewer', ids.viewerRoleId);
    const { PATCH } = await import('@/app/api/admin/users/[id]/route');
    const res = await PATCH(
      jsonRequest('http://localhost/api/admin/users/target-2', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Hijack' }),
      }),
      { params: Promise.resolve({ id: 'target-2' }) },
    );
    expect(res.status).toBe(403);
  });

  it('DELETE /api/admin/users/[id] soft-deletes (anonymises email + sets deletedAt)', async () => {
    await insertUser('target-3', 'target3@example.com', 'viewer', ids.viewerRoleId);
    const { DELETE } = await import('@/app/api/admin/users/[id]/route');
    const res = await DELETE(
      jsonRequest('http://localhost/api/admin/users/target-3', { method: 'DELETE' }),
      { params: Promise.resolve({ id: 'target-3' }) },
    );
    expect(res.status).toBe(200);

    const [row] = await db.select().from(schema.users).where(eq(schema.users.id, 'target-3'));
    expect(row?.deletedAt).not.toBeNull();
    expect(row?.email).toBe('deleted-target-3@deleted.invalid');
    expect(row?.passwordHash).toBeNull();
  });

  it('POST /api/admin/users/[id]/force-logout deletes sessions', async () => {
    await insertUser('target-4', 'target4@example.com', 'viewer', ids.viewerRoleId);
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    await db.insert(schema.sessions).values([
      { id: 's1', userId: 'target-4', tokenHash: 'h1', expiresAt, createdAt: now },
      { id: 's2', userId: 'target-4', tokenHash: 'h2', expiresAt, createdAt: now },
    ]);

    const { POST } = await import('@/app/api/admin/users/[id]/force-logout/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/target-4/force-logout', { method: 'POST' }),
      { params: Promise.resolve({ id: 'target-4' }) },
    );
    expect(res.status).toBe(200);

    const left = await db.select().from(schema.sessions).where(eq(schema.sessions.userId, 'target-4'));
    expect(left).toHaveLength(0);
  });

  it('POST /api/admin/users/[id]/force-logout as editor -> 403 (security:force-logout missing)', async () => {
    sessionRef.current = { userId: 'editor-1', role: 'editor' };
    await insertUser('target-5', 'target5@example.com', 'viewer', ids.viewerRoleId);
    const { POST } = await import('@/app/api/admin/users/[id]/force-logout/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/target-5/force-logout', { method: 'POST' }),
      { params: Promise.resolve({ id: 'target-5' }) },
    );
    expect(res.status).toBe(403);
  });

  it('GET /api/admin/users/[id]/login-activity returns auth events for the user', async () => {
    await insertUser('target-6', 'target6@example.com', 'viewer', ids.viewerRoleId);
    const now = new Date().toISOString();
    await db.insert(schema.auditLog).values([
      { id: 'a1', userId: 'target-6', action: 'user.login', createdAt: now },
      { id: 'a2', userId: 'target-6', action: 'user.login_failed', createdAt: now },
      { id: 'a3', userId: 'target-6', action: 'user.profile.update', createdAt: now },
    ]);

    const { GET } = await import('@/app/api/admin/users/[id]/login-activity/route');
    const res = await GET(
      jsonRequest('http://localhost/api/admin/users/target-6/login-activity?limit=10'),
      { params: Promise.resolve({ id: 'target-6' }) },
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    const actions = (body.data.items as Array<{ action: string }>).map((i) => i.action).sort();
    expect(actions).toEqual(['user.login', 'user.login_failed']);
  });

  it('GET /api/admin/users/list returns paginated users excluding soft-deleted', async () => {
    await insertUser('alive-1', 'alive1@example.com', 'viewer', ids.viewerRoleId);
    await insertUser('alive-2', 'alive2@example.com', 'viewer', ids.viewerRoleId);
    await insertUser('zombie', 'zombie@example.com', 'viewer', ids.viewerRoleId);
    await db
      .update(schema.users)
      .set({ deletedAt: new Date().toISOString() })
      .where(eq(schema.users.id, 'zombie'));

    const { GET } = await import('@/app/api/admin/users/list/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/users/list?page=1&pageSize=25'));
    expect(res.status).toBe(200);
    const body = await res.json();
    const userIds = (body.data.items as Array<{ id: string }>).map((i) => i.id);
    expect(userIds).toContain('alive-1');
    expect(userIds).toContain('alive-2');
    expect(userIds).not.toContain('zombie');
  });

  it('PATCH status=suspended also revokes sessions and audits both events', async () => {
    await insertUser('target-7', 'target7@example.com', 'viewer', ids.viewerRoleId);
    const now = new Date().toISOString();
    await db.insert(schema.sessions).values([
      { id: 'sess7', userId: 'target-7', tokenHash: 'h7', expiresAt: new Date(Date.now() + 3600000).toISOString(), createdAt: now },
    ]);

    const { PATCH } = await import('@/app/api/admin/users/[id]/route');
    const res = await PATCH(
      jsonRequest('http://localhost/api/admin/users/target-7', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'suspended' }),
      }),
      { params: Promise.resolve({ id: 'target-7' }) },
    );
    expect(res.status).toBe(200);

    const left = await db.select().from(schema.sessions).where(eq(schema.sessions.userId, 'target-7'));
    expect(left).toHaveLength(0);

    const statusAudits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'user.status_changed'));
    expect(statusAudits).toHaveLength(1);
  });

  // --- Phase 4 B3 - bulk operations -----------------------

  it('POST /api/admin/users/bulk-status as admin -> suspends many + revokes their sessions + audits each', async () => {
    await insertUser('bulk-1', 'b1@example.com', 'viewer', ids.viewerRoleId);
    await insertUser('bulk-2', 'b2@example.com', 'viewer', ids.viewerRoleId);
    await insertUser('bulk-3', 'b3@example.com', 'viewer', ids.viewerRoleId);
    const now = new Date().toISOString();
    const exp = new Date(Date.now() + 3600000).toISOString();
    await db.insert(schema.sessions).values([
      { id: 'b1s', userId: 'bulk-1', tokenHash: 'h1', expiresAt: exp, createdAt: now },
      { id: 'b2s', userId: 'bulk-2', tokenHash: 'h2', expiresAt: exp, createdAt: now },
    ]);

    const { POST } = await import('@/app/api/admin/users/bulk-status/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/bulk-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: ['bulk-1', 'bulk-2', 'bulk-3'], status: 'suspended' }),
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.processed).toBe(3);
    expect(body.data.failed).toEqual([]);

    const rows = await db
      .select({ id: schema.users.id, status: schema.users.status })
      .from(schema.users)
      .where(eq(schema.users.status, 'suspended'));
    const suspendedIds = rows.map((r) => r.id).sort();
    expect(suspendedIds).toEqual(['bulk-1', 'bulk-2', 'bulk-3']);

    const sessionsLeft = await db.select().from(schema.sessions);
    expect(sessionsLeft.length).toBe(0);

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'user.status_changed'));
    expect(audits.length).toBe(3);
  });

  it('POST /api/admin/users/bulk-status as editor -> 403 (users:write missing)', async () => {
    sessionRef.current = { userId: 'editor-1', role: 'editor' };
    await insertUser('bulk-e1', 'be1@example.com', 'viewer', ids.viewerRoleId);
    const { POST } = await import('@/app/api/admin/users/bulk-status/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/bulk-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: ['bulk-e1'], status: 'suspended' }),
      }),
    );
    expect(res.status).toBe(403);
  });

  it('POST /api/admin/users/bulk-status rejects when actor includes self -> 400', async () => {
    const { POST } = await import('@/app/api/admin/users/bulk-status/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/bulk-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: ['admin-1'], status: 'suspended' }),
      }),
    );
    expect(res.status).toBe(400);
    // Sanity: actor is still active
    const [row] = await db.select().from(schema.users).where(eq(schema.users.id, 'admin-1'));
    expect(row?.status).toBe('active');
  });

  it('POST /api/admin/users/bulk-status rejects when ids exceed cap -> 400', async () => {
    const tooMany = Array.from({ length: 101 }, (_, i) => `id-${i}`);
    const { POST } = await import('@/app/api/admin/users/bulk-status/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/bulk-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: tooMany, status: 'active' }),
      }),
    );
    expect(res.status).toBe(400);
  });

  it('POST /api/admin/users/bulk-delete as admin -> soft-deletes many + reports failures for already-deleted', async () => {
    await insertUser('del-1', 'd1@example.com', 'viewer', ids.viewerRoleId);
    await insertUser('del-2', 'd2@example.com', 'viewer', ids.viewerRoleId);
    await insertUser('del-3', 'd3@example.com', 'viewer', ids.viewerRoleId);
    // Pre-delete del-3 so the bulk call hits the idempotent skip path.
    await db
      .update(schema.users)
      .set({ deletedAt: new Date().toISOString() })
      .where(eq(schema.users.id, 'del-3'));

    const { POST } = await import('@/app/api/admin/users/bulk-delete/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: ['del-1', 'del-2', 'del-3'] }),
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.processed).toBe(2);
    expect(body.data.failed).toEqual([{ id: 'del-3', reason: 'already_deleted' }]);

    const [d1] = await db.select().from(schema.users).where(eq(schema.users.id, 'del-1'));
    expect(d1?.email).toBe('deleted-del-1@deleted.invalid');
    expect(d1?.deletedAt).not.toBeNull();
    expect(d1?.passwordHash).toBeNull();
  });

  it('POST /api/admin/users/bulk-delete as admin including self -> 400 + nothing deleted', async () => {
    await insertUser('del-keep', 'dk@example.com', 'viewer', ids.viewerRoleId);
    const { POST } = await import('@/app/api/admin/users/bulk-delete/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: ['admin-1', 'del-keep'] }),
      }),
    );
    expect(res.status).toBe(400);
    const [keep] = await db.select().from(schema.users).where(eq(schema.users.id, 'del-keep'));
    expect(keep?.deletedAt).toBeNull();
  });

  it('POST /api/admin/users/bulk-delete as editor -> 403 (users:delete missing)', async () => {
    sessionRef.current = { userId: 'editor-1', role: 'editor' };
    await insertUser('del-e1', 'de@example.com', 'viewer', ids.viewerRoleId);
    const { POST } = await import('@/app/api/admin/users/bulk-delete/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: ['del-e1'] }),
      }),
    );
    expect(res.status).toBe(403);
  });

  it('GET /api/admin/users/list?idsOnly=true&status=active returns id list capped at 100', async () => {
    // Active users - only these should come back when filtered
    for (let i = 0; i < 5; i++) {
      await insertUser(`ids-active-${i}`, `ia${i}@example.com`, 'viewer', ids.viewerRoleId, 'active');
    }
    // Suspended users - should be excluded by the status filter
    for (let i = 0; i < 3; i++) {
      await insertUser(`ids-susp-${i}`, `is${i}@example.com`, 'viewer', ids.viewerRoleId, 'suspended');
    }

    const { GET } = await import('@/app/api/admin/users/list/route');
    const res = await GET(
      jsonRequest('http://localhost/api/admin/users/list?idsOnly=true&status=active'),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    const returned = body.data.ids as string[];
    // The seeded admin-1 + editor-1 are also active so they may appear too,
    // but every returned id should NOT be one of the suspended ones.
    for (const id of returned) {
      expect(id.startsWith('ids-susp-')).toBe(false);
    }
    // And every active "ids-active-*" should appear.
    for (let i = 0; i < 5; i++) {
      expect(returned).toContain(`ids-active-${i}`);
    }
  });

  it('GET /api/admin/users/list with createdFrom/createdTo filters by date range', async () => {
    const longAgo = '2020-01-01T00:00:00.000Z';
    const recent = '2026-04-15T00:00:00.000Z';
    await db.insert(schema.users).values([
      {
        id: 'old-1', email: 'old1@example.com', emailVerified: true, passwordHash: 'h',
        name: 'old1', role: 'viewer', roleId: ids.viewerRoleId, status: 'active',
        createdAt: longAgo, updatedAt: longAgo,
      },
      {
        id: 'new-1', email: 'new1@example.com', emailVerified: true, passwordHash: 'h',
        name: 'new1', role: 'viewer', roleId: ids.viewerRoleId, status: 'active',
        createdAt: recent, updatedAt: recent,
      },
    ]);

    const { GET } = await import('@/app/api/admin/users/list/route');
    const res = await GET(
      jsonRequest(
        'http://localhost/api/admin/users/list?page=1&pageSize=25&createdFrom=2026-01-01&createdTo=2026-12-31',
      ),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    const returned = (body.data.items as Array<{ id: string }>).map((i) => i.id);
    expect(returned).toContain('new-1');
    expect(returned).not.toContain('old-1');
  });

  it('DELETE on /api/admin/users/[id]/sessions/[sessionId] revokes one session only', async () => {
    await insertUser('target-8', 'target8@example.com', 'viewer', ids.viewerRoleId);
    const now = new Date().toISOString();
    await db.insert(schema.sessions).values([
      { id: 'keep', userId: 'target-8', tokenHash: 'hk', expiresAt: new Date(Date.now() + 3600000).toISOString(), createdAt: now },
      { id: 'kill', userId: 'target-8', tokenHash: 'hh', expiresAt: new Date(Date.now() + 3600000).toISOString(), createdAt: now },
    ]);

    const { DELETE } = await import('@/app/api/admin/users/[id]/sessions/[sessionId]/route');
    const res = await DELETE(
      jsonRequest('http://localhost/api/admin/users/target-8/sessions/kill', { method: 'DELETE' }),
      { params: Promise.resolve({ id: 'target-8', sessionId: 'kill' }) },
    );
    expect(res.status).toBe(200);

    const left = await db.select().from(schema.sessions).where(eq(schema.sessions.userId, 'target-8'));
    expect(left.map((s) => s.id)).toEqual(['keep']);
  });
});

