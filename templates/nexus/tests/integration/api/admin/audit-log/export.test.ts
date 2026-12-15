// @vitest-environment node
/**
 * Phase 4 B5 - /api/admin/audit-log/export integration tests.
 *
 * Covers CSV + JSON streaming, the audit:export permission gate, and the
 * `audit.exported` audit row written after each download.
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

async function seed(): Promise<void> {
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
  const [readerRole] = await db.insert(schema.roles)
    .values({ slug: 'reader', label: 'Reader', isSystem: true, createdAt: now })
    .returning();

  // Admin: read + export. Reader: read only - exercises the export gate.
  const adminPerms = ['audit:read', 'audit:export'];
  const readerPerms = ['audit:read'];
  const permIdBySlug = new Map<string, string>();
  for (const slug of [...adminPerms, ...readerPerms]) {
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
  for (const slug of readerPerms) {
    await db.insert(schema.rolePermissions).values({
      roleId: readerRole!.id, permissionId: permIdBySlug.get(slug)!, createdAt: now,
    });
  }

  await db.insert(schema.users).values([
    {
      id: 'admin-1', email: 'admin@example.com', emailVerified: true,
      passwordHash: 'hash', name: 'Admin', role: 'admin', roleId: adminRole!.id,
      status: 'active', createdAt: now, updatedAt: now,
    },
    {
      id: 'reader-1', email: 'reader@example.com', emailVerified: true,
      passwordHash: 'hash', name: 'Reader', role: 'reader', roleId: readerRole!.id,
      status: 'active', createdAt: now, updatedAt: now,
    },
  ]);

  const baseT = new Date('2026-04-01T10:00:00Z').getTime();
  await db.insert(schema.auditLog).values([
    {
      id: uuidv4(), userId: 'admin-1', action: 'user.login',
      entityType: 'user', entityId: 'admin-1', details: null,
      ipAddress: '10.0.0.1', userAgent: 'test',
      createdAt: new Date(baseT).toISOString(),
    },
    {
      id: uuidv4(), userId: 'admin-1', action: 'data.exported',
      entityType: 'users', entityId: null,
      details: JSON.stringify({ format: 'csv', rowCount: 5 }),
      ipAddress: '10.0.0.1', userAgent: 'test',
      createdAt: new Date(baseT + 60_000).toISOString(),
    },
  ]);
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

describe('/api/admin/audit-log/export (Phase 4 B5)', () => {
  beforeEach(async () => {
    await seed();
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  it('GET ?format=csv returns CSV with header row + data rows + correct headers', async () => {
    const { GET } = await import('@/app/api/admin/audit-log/export/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/audit-log/export?format=csv'));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toMatch(/text\/csv/);
    expect(res.headers.get('Content-Disposition')).toMatch(/audit-log-\d{4}-\d{2}-\d{2}\.csv/);
    const body = await streamToString(res.body);
    const lines = body.trim().split(/\r\n/);
    expect(lines[0]).toBe(
      'id,createdAt,userId,userName,userEmail,action,entityType,entityId,ipAddress,userAgent,details',
    );
    // 2 seeded rows + 1 freshly written `audit.exported` row from this very call.
    expect(lines.length).toBeGreaterThanOrEqual(3);
    expect(body).toContain('user.login');
    expect(body).toContain('data.exported');
  });

  it('GET ?format=json streams a valid JSON array', async () => {
    const { GET } = await import('@/app/api/admin/audit-log/export/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/audit-log/export?format=json'));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toMatch(/application\/json/);
    const body = await streamToString(res.body);
    const parsed = JSON.parse(body);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed.length).toBeGreaterThanOrEqual(2);
    expect(parsed[0]).toMatchObject({
      action: expect.any(String),
      createdAt: expect.any(String),
    });
  });

  it('writes an `audit.exported` audit row after each export', async () => {
    const { GET } = await import('@/app/api/admin/audit-log/export/route');
    await GET(jsonRequest('http://localhost/api/admin/audit-log/export?format=csv'));
    const rows = await db.select().from(schema.auditLog);
    const exportedRow = rows.find((r) => r.action === 'audit.exported');
    expect(exportedRow).toBeTruthy();
    expect(exportedRow?.userId).toBe('admin-1');
  });

  it('GET as reader (audit:read but no audit:export) -> 403', async () => {
    sessionRef.current = { userId: 'reader-1', role: 'reader' };
    const { GET } = await import('@/app/api/admin/audit-log/export/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/audit-log/export?format=csv'));
    expect(res.status).toBe(403);
  });
});

