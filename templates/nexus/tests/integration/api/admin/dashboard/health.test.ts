// @vitest-environment node
/**
 * Phase 4 B6 - /api/admin/dashboard/health integration tests.
 *
 * Verifies permission gate, the database probe, the email "not_configured"
 * branch when SMTP_HOST is unset, and the storage local-disk check.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { access, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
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

async function seed() {
  const now = new Date().toISOString();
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

  const [perm] = await db
    .insert(schema.permissions)
    .values({ slug: 'security:read', label: 'security:read', group: 'Security', createdAt: now })
    .returning();
  await db
    .insert(schema.rolePermissions)
    .values({ roleId: adminRole!.id, permissionId: perm!.id, createdAt: now });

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
}

function jsonRequest(url: string) {
  return new Request(url) as unknown as import('next/server').NextRequest;
}

describe('/api/admin/dashboard/health', () => {
  const originalSmtpHost = process.env.SMTP_HOST;

  beforeEach(async () => {
    await seed();
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
    delete process.env.SMTP_HOST;
  });

  afterEach(() => {
    if (originalSmtpHost) process.env.SMTP_HOST = originalSmtpHost;
    else delete process.env.SMTP_HOST;
  });

  it('returns DB / Email / Storage rows', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/health/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/health'));
    expect(res.status).toBe(200);
    const body = await res.json();
    const keys = body.data.checks.map((c: { key: string }) => c.key);
    expect(keys).toContain('database');
    expect(keys).toContain('email');
    expect(keys).toContain('storage');
  });

  it('database probe reports ok when SELECT 1 succeeds', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/health/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/health'));
    const body = await res.json();
    const dbRow = body.data.checks.find((c: { key: string }) => c.key === 'database');
    expect(['ok', 'slow']).toContain(dbRow.status);
    expect(typeof dbRow.latencyMs).toBe('number');
  });

  it('email reports not_configured when SMTP_HOST is unset', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/health/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/health'));
    const body = await res.json();
    const emailRow = body.data.checks.find((c: { key: string }) => c.key === 'email');
    expect(emailRow.status).toBe('not_configured');
    expect(emailRow.latencyMs).toBeNull();
  });

  it('creates the local uploads directory before reporting storage healthy', async () => {
    const originalCwd = process.cwd();
    const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'nexus-health-storage-'));
    const uploadsDir = path.join(tmpDir, 'uploads');

    try {
      process.chdir(tmpDir);
      const { GET } = await import('@/app/api/admin/dashboard/health/route');
      const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/health'));
      const body = await res.json();
      const storageRow = body.data.checks.find((c: { key: string }) => c.key === 'storage');

      expect(['ok', 'slow']).toContain(storageRow.status);
      await expect(access(uploadsDir)).resolves.toBeUndefined();
    } finally {
      process.chdir(originalCwd);
      await rm(tmpDir, { recursive: true, force: true }).catch(() => undefined);
    }
  });

  it('viewer without security:read is rejected with 403', async () => {
    sessionRef.current = { userId: 'viewer-1', role: 'viewer' };
    const { GET } = await import('@/app/api/admin/dashboard/health/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/health'));
    expect(res.status).toBe(403);
  });

  it('overall rollup ignores not_configured rows', async () => {
    const { GET } = await import('@/app/api/admin/dashboard/health/route');
    const res = await GET(jsonRequest('http://localhost/api/admin/dashboard/health'));
    const body = await res.json();
    // With email reported as not_configured, the worst-case rollup must
    // NOT bubble that up. Email's own row is preserved as not_configured,
    // but `overall` is whatever the live checks (database, storage)
    // produce - never not_configured.
    const emailRow = body.data.checks.find((c: { key: string }) => c.key === 'email');
    expect(emailRow.status).toBe('not_configured');
    expect(body.data.overall).not.toBe('not_configured');
  });
});

