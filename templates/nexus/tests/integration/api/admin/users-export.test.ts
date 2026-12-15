// @vitest-environment node
/**
 * Phase 4 B4 - /api/admin/users/export integration tests.
 *
 * Covers:
 *   1. CSV export honours filters and returns correct content-type + headers
 *   2. JSON export streams a valid JSON array
 *   3. 403 for editor whose role is missing data:export (override seeded perms)
 *   4. Empty result returns header-row-only CSV / `[]` JSON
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

interface SeededIds {
  adminRoleId: string;
  editorRoleId: string;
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

  const [adminRole] = await db
    .insert(schema.roles)
    .values({ slug: 'admin', label: 'Admin', isSystem: true, createdAt: now })
    .returning();
  const [editorRole] = await db
    .insert(schema.roles)
    .values({ slug: 'editor', label: 'Editor', isSystem: true, createdAt: now })
    .returning();
  // Viewer role exists for completeness but no test exercises it directly.
  await db
    .insert(schema.roles)
    .values({ slug: 'viewer', label: 'Viewer', isSystem: true, createdAt: now });

  // Admin has both users:read AND data:export. Editor has users:read only -
  // tests below exercise the data:export gate explicitly.
  const adminPerms = ['users:read', 'data:export', 'data:import'];
  const editorPerms = ['users:read'];
  const permIdBySlug = new Map<string, string>();
  for (const slug of [...adminPerms, ...editorPerms]) {
    if (permIdBySlug.has(slug)) continue;
    const [row] = await db
      .insert(schema.permissions)
      .values({ slug, label: slug, group: 'Data', createdAt: now })
      .returning();
    permIdBySlug.set(slug, row!.id);
  }
  for (const slug of adminPerms) {
    await db.insert(schema.rolePermissions).values({
      roleId: adminRole!.id,
      permissionId: permIdBySlug.get(slug)!,
      createdAt: now,
    });
  }
  for (const slug of editorPerms) {
    await db.insert(schema.rolePermissions).values({
      roleId: editorRole!.id,
      permissionId: permIdBySlug.get(slug)!,
      createdAt: now,
    });
  }

  return {
    adminRoleId: adminRole!.id,
    editorRoleId: editorRole!.id,
  };
}

async function insertUser(
  id: string,
  email: string,
  legacyRole: string,
  roleId: string | null,
  status: 'active' | 'pending' | 'suspended' = 'active',
  createdAt: string = new Date().toISOString(),
): Promise<void> {
  await db.insert(schema.users).values({
    id,
    email,
    emailVerified: true,
    passwordHash: 'hash',
    name: id,
    role: legacyRole,
    roleId,
    status,
    createdAt,
    updatedAt: createdAt,
  });
}

function jsonRequest(url: string, init?: RequestInit) {
  return new Request(url, init) as unknown as import('next/server').NextRequest;
}

async function streamToString(stream: ReadableStream<Uint8Array> | null): Promise<string> {
  if (!stream) return '';
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const merged = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    merged.set(c, off);
    off += c.length;
  }
  return new TextDecoder().decode(merged);
}

describe('/api/admin/users/export (Phase 4 B4)', () => {
  let ids: SeededIds;

  beforeEach(async () => {
    ids = await seedRbac();
    await insertUser('admin-1', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('editor-1', 'editor@example.com', 'editor', ids.editorRoleId);
    await insertUser('alice', 'alice@example.com', 'viewer', null, 'active', '2026-01-01T00:00:00.000Z');
    await insertUser('bob', 'bob@example.com', 'editor', ids.editorRoleId, 'suspended', '2026-02-01T00:00:00.000Z');
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  it('GET ?format=csv as admin returns CSV with header + rows + correct headers', async () => {
    const { GET } = await import('@/app/api/admin/users/export/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/users/export?format=csv'));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toMatch(/text\/csv/);
    expect(res.headers.get('Content-Disposition')).toMatch(/users-export-\d{4}-\d{2}-\d{2}\.csv/);
    const body = await streamToString(res.body);
    // Header row + 4 data rows.
    const lines = body.trim().split(/\r\n/);
    expect(lines[0]).toBe('id,name,email,role,status,createdAt,lastLoginAt');
    expect(lines).toHaveLength(5);
    expect(body).toContain('alice@example.com');
    expect(body).toContain('bob@example.com');

    // Audit row written.
    const audits = await db.select().from(schema.auditLog);
    const exportRow = audits.find((a) => a.action === 'data.exported');
    expect(exportRow).toBeTruthy();
  });

  it('GET ?format=csv with status=active filter excludes suspended bob', async () => {
    const { GET } = await import('@/app/api/admin/users/export/route');
    const res = await GET(
      jsonRequest('http://localhost/api/admin/users/export?format=csv&status=active'),
    );
    expect(res.status).toBe(200);
    const body = await streamToString(res.body);
    expect(body).toContain('alice@example.com');
    expect(body).not.toContain('bob@example.com');
  });

  it('GET ?format=json streams a valid JSON array', async () => {
    const { GET } = await import('@/app/api/admin/users/export/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/users/export?format=json'));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toMatch(/application\/json/);
    const body = await streamToString(res.body);
    const parsed = JSON.parse(body);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed).toHaveLength(4);
    expect(parsed[0]).toMatchObject({ name: expect.any(String), email: expect.any(String) });
  });

  it('GET as editor without data:export -> 403', async () => {
    sessionRef.current = { userId: 'editor-1', role: 'editor' };
    const { GET } = await import('@/app/api/admin/users/export/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/users/export?format=csv'));
    expect(res.status).toBe(403);
  });

  it('GET ?format=csv with no matching users returns header-row-only CSV', async () => {
    // Filter that matches nothing - createdFrom in the future.
    const { GET } = await import('@/app/api/admin/users/export/route');
    const res = await GET(
      jsonRequest('http://localhost/api/admin/users/export?format=csv&createdFrom=2099-01-01'),
    );
    expect(res.status).toBe(200);
    const body = await streamToString(res.body);
    expect(body.trim()).toBe('id,name,email,role,status,createdAt,lastLoginAt');
  });

  it('GET ?format=json with no matching users returns []', async () => {
    const { GET } = await import('@/app/api/admin/users/export/route');
    const res = await GET(
      jsonRequest('http://localhost/api/admin/users/export?format=json&createdFrom=2099-01-01'),
    );
    expect(res.status).toBe(200);
    const body = await streamToString(res.body);
    expect(body.trim()).toBe('[]');
  });
});

