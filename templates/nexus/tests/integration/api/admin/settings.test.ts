// @vitest-environment node
/**
 * Phase 4 B7 - /api/admin/settings/* integration tests.
 *
 * Asserts permission gates (admin OK, editor 403 on PUT), secret masking on
 * GET, audit-log emission on PUT, type-validation rejection, and 404 for
 * unknown keys.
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
  'users:read', 'users:write',
  'roles:read', 'roles:assign',
  'data:read', 'data:write', 'data:export',
  'settings:read', 'settings:write',
  'audit:read',
  'security:read',
];
const EDITOR_PERMS = ['users:read', 'roles:read', 'data:read', 'settings:read'];
const VIEWER_PERMS = ['users:read'];

const PERM_GROUP_BY_SLUG: Record<string, string> = {
  'users:read': 'Users', 'users:write': 'Users',
  'roles:read': 'Roles', 'roles:assign': 'Roles',
  'data:read': 'Data', 'data:write': 'Data', 'data:export': 'Data',
  'settings:read': 'Settings', 'settings:write': 'Settings',
  'audit:read': 'Audit',
  'security:read': 'Security',
};

interface SeededIds {
  adminRoleId: string;
  editorRoleId: string;
  viewerRoleId: string;
}

async function seedRbac(): Promise<SeededIds> {
  const now = new Date().toISOString();
  await db.delete(schema.auditLog);
  await db.delete(schema.systemSettings);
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

  const allSlugs = Array.from(new Set([...ADMIN_PERMS, ...EDITOR_PERMS, ...VIEWER_PERMS]));
  const permIdBySlug = new Map<string, string>();
  for (const slug of allSlugs) {
    const [row] = await db.insert(schema.permissions).values({
      slug, label: slug, group: PERM_GROUP_BY_SLUG[slug] ?? 'Other', createdAt: now,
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
): Promise<void> {
  const now = new Date().toISOString();
  await db.insert(schema.users).values({
    id, email, emailVerified: true, passwordHash: 'hash',
    name: id, role: legacyRole, roleId, status: 'active',
    createdAt: now, updatedAt: now,
  });
}

async function seedSettings(): Promise<void> {
  const now = new Date().toISOString();
  await db.insert(schema.systemSettings).values([
    {
      key: 'general.platform_name',
      value: 'Nexus' as never,
      category: 'general',
      label: 'Platform name',
      description: null,
      type: 'string',
      metadata: { maxLength: 64 },
      isSecret: false,
      updatedAt: now,
      updatedBy: 'admin-1',
    },
    {
      key: 'security.password_min_length',
      value: 12 as never,
      category: 'security',
      label: 'Password min length',
      description: null,
      type: 'number',
      metadata: { min: 8, max: 128 },
      isSecret: false,
      updatedAt: now,
      updatedBy: 'admin-1',
    },
    {
      key: 'integrations.webhook_signing_secret',
      value: 'whsec_real' as never,
      category: 'integrations',
      label: 'Webhook secret',
      description: null,
      type: 'string',
      metadata: {},
      isSecret: true,
      updatedAt: now,
      updatedBy: 'admin-1',
    },
  ]);
}

function jsonRequest(url: string, init?: RequestInit) {
  return new Request(url, init) as unknown as import('next/server').NextRequest;
}

async function resetCacheAndSeed(ids: SeededIds): Promise<void> {
  const { clearSettingsCache } = await import('@/services/settings.service');
  clearSettingsCache();
  await insertUser('admin-1', 'admin@example.com', 'admin', ids.adminRoleId);
  await insertUser('editor-1', 'editor@example.com', 'editor', ids.editorRoleId);
  await insertUser('viewer-1', 'viewer@example.com', 'viewer', ids.viewerRoleId);
  await seedSettings();
}

describe('/api/admin/settings/* (Phase 4 B7)', () => {
  let ids: SeededIds;

  beforeEach(async () => {
    ids = await seedRbac();
    await resetCacheAndSeed(ids);
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  it('GET /api/admin/settings as admin -> 200 + masks secrets', async () => {
    const { GET } = await import('@/app/api/admin/settings/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/settings'));
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: { items: Array<{ key: string; value: unknown; isSecret: boolean }> };
    };
    expect(body.data.items.length).toBe(3);
    const secret = body.data.items.find((i) => i.key === 'integrations.webhook_signing_secret')!;
    expect(secret.value).toBe('***');
    expect(secret.isSecret).toBe(true);
    const platform = body.data.items.find((i) => i.key === 'general.platform_name')!;
    expect(platform.value).toBe('Nexus');
  });

  it('GET /api/admin/settings as viewer -> 403 (no settings:read)', async () => {
    sessionRef.current = { userId: 'viewer-1', role: 'viewer' };
    const { GET } = await import('@/app/api/admin/settings/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/settings'));
    expect(res.status).toBe(403);
  });

  it('GET /api/admin/settings as editor -> 200 (settings:read granted)', async () => {
    sessionRef.current = { userId: 'editor-1', role: 'editor' };
    const { GET } = await import('@/app/api/admin/settings/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/settings'));
    expect(res.status).toBe(200);
  });

  it('PUT /api/admin/settings/[key] as admin -> 200 + writes value + audit row', async () => {
    const { PUT } = await import('@/app/api/admin/settings/[key]/route');
    const res = await PUT(
      jsonRequest('http://localhost/api/admin/settings/general.platform_name', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: 'New Platform' }),
      }),
      { params: Promise.resolve({ key: 'general.platform_name' }) },
    );
    expect(res.status).toBe(200);

    const [row] = await db
      .select()
      .from(schema.systemSettings)
      .where(eq(schema.systemSettings.key, 'general.platform_name'));
    expect(row?.value).toBe('New Platform');

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'setting.updated'));
    expect(audits).toHaveLength(1);
  });

  it('PUT /api/admin/settings/[key] as editor -> 403 (no settings:write)', async () => {
    sessionRef.current = { userId: 'editor-1', role: 'editor' };
    const { PUT } = await import('@/app/api/admin/settings/[key]/route');
    const res = await PUT(
      jsonRequest('http://localhost/api/admin/settings/general.platform_name', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: 'Hijack' }),
      }),
      { params: Promise.resolve({ key: 'general.platform_name' }) },
    );
    expect(res.status).toBe(403);
  });

  it('PUT /api/admin/settings/[key] with wrong type -> 400', async () => {
    const { PUT } = await import('@/app/api/admin/settings/[key]/route');
    const res = await PUT(
      jsonRequest('http://localhost/api/admin/settings/security.password_min_length', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: 'twelve' }),
      }),
      { params: Promise.resolve({ key: 'security.password_min_length' }) },
    );
    expect(res.status).toBe(400);
  });

  it('PUT /api/admin/settings/[key] for unknown key -> 404', async () => {
    const { PUT } = await import('@/app/api/admin/settings/[key]/route');
    const res = await PUT(
      jsonRequest('http://localhost/api/admin/settings/does.not.exist', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: 'anything' }),
      }),
      { params: Promise.resolve({ key: 'does.not.exist' }) },
    );
    expect(res.status).toBe(404);
  });

  it('GET /api/admin/settings/[key]?reveal=true unmasks the secret for settings:write holders', async () => {
    const { GET } = await import('@/app/api/admin/settings/[key]/route');
    const res = await GET(
      jsonRequest(
        'http://localhost/api/admin/settings/integrations.webhook_signing_secret?reveal=true',
      ),
      { params: Promise.resolve({ key: 'integrations.webhook_signing_secret' }) },
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { data: { setting: { value: unknown } } };
    expect(body.data.setting.value).toBe('whsec_real');
  });
});

