// @vitest-environment node
/**
 * Phase 4 B4 - /api/admin/users/import/* integration tests.
 *
 * Covers:
 *   1. parse step returns headers + sample rows + sessionId
 *   2. validate step finds within-batch duplicate emails
 *   3. validate step finds emails already in DB
 *   4. validate step rejects invalid roles
 *   5. commit step inserts only the valid rows
 *   6. race-condition handling between validate and commit
 *   7. 403 for editor without data:import
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm } from 'fs/promises';
import os from 'os';
import path from 'path';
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
  viewerRoleId: string;
}

async function seedRbac(): Promise<SeededIds> {
  const now = new Date().toISOString();
  await db.delete(schema.importSessions);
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
  const [editorRole] = await db
    .insert(schema.roles)
    .values({ slug: 'editor', label: 'Editor', isSystem: true, createdAt: now })
    .returning();
  const [viewerRole] = await db
    .insert(schema.roles)
    .values({ slug: 'viewer', label: 'Viewer', isSystem: true, createdAt: now })
    .returning();

  // Admin has data:import + data:export. Editor has neither.
  const adminPerms = ['users:read', 'data:import', 'data:export'];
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
    id,
    email,
    emailVerified: true,
    passwordHash: 'hash',
    name: id,
    role: legacyRole,
    roleId,
    status: 'active',
    createdAt: now,
    updatedAt: now,
  });
}

async function seedUploadFromCsv(
  uploadId: string,
  ownerUserId: string,
  csv: string,
): Promise<void> {
  const { writeFile, mkdir } = await import('fs/promises');
  const { randomBytes, createHash } = await import('crypto');
  const userPrefix = createHash('sha256').update(ownerUserId).digest('hex').slice(0, 12);
  const random = randomBytes(16).toString('hex');
  const storageKey = `uploads/${userPrefix}/${random}.csv`;

  // The local driver resolves keys under `process.cwd()/uploads/<key>` so a
  // key like `uploads/<prefix>/<file>.csv` lands at
  // `process.cwd()/uploads/uploads/<prefix>/<file>.csv`. Mirror that here.
  const filepath = path.join(process.cwd(), 'uploads', storageKey);
  await mkdir(path.dirname(filepath), { recursive: true });
  await writeFile(filepath, csv, 'utf8');

  const now = new Date().toISOString();
  await db.insert(schema.uploads).values({
    id: uploadId,
    userId: ownerUserId,
    filename: 'import.csv',
    mimeType: 'text/csv',
    size: Buffer.byteLength(csv, 'utf8'),
    storageKey,
    storageProvider: 'local',
    createdAt: now,
  });
}

function jsonRequest(url: string, init?: RequestInit) {
  return new Request(url, init) as unknown as import('next/server').NextRequest;
}

describe('/api/admin/users/import/* (Phase 4 B4)', () => {
  let ids: SeededIds;
  let tmpDir: string;
  const originalCwd = process.cwd();

  beforeEach(async () => {
    void db;
    tmpDir = await mkdtemp(path.join(os.tmpdir(), 'nexus-import-test-'));
    process.chdir(tmpDir);

    ids = await seedRbac();
    await insertUser('admin-1', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('editor-1', 'editor@example.com', 'editor', ids.editorRoleId);
    sessionRef.current = { userId: 'admin-1', role: 'admin' };
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await rm(tmpDir, { recursive: true, force: true });
  });

  it('parse step returns headers + sample rows + sessionId', async () => {
    const csv = 'Full Name,Email,Role\nAlice,alice@example.com,viewer\nBob,bob@example.com,editor\n';
    await seedUploadFromCsv('upload-1', 'admin-1', csv);

    const { POST } = await import('@/app/api/admin/users/import/parse/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/import/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId: 'upload-1', entityType: 'users' }),
      }),
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.data.headers).toEqual(['Full Name', 'Email', 'Role']);
    expect(body.data.totalRows).toBe(2);
    expect(body.data.sessionId).toBeTruthy();
    expect(body.data.sampleRows[0]).toEqual(['Alice', 'alice@example.com', 'viewer']);

    const [session] = await db.select().from(schema.importSessions);
    expect(session?.status).toBe('parsed');
  });

  it('validate step finds within-batch duplicate emails', async () => {
    const csv =
      'Full Name,Email,Role\nAlice,alice@example.com,viewer\nAlice2,alice@example.com,editor\nBob,bob@example.com,viewer\n';
    await seedUploadFromCsv('upload-2', 'admin-1', csv);

    const parseRes = await (await import('@/app/api/admin/users/import/parse/route')).POST(
      jsonRequest('http://localhost/api/admin/users/import/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId: 'upload-2' }),
      }),
    );
    const sessionId = (await parseRes.json()).data.sessionId;

    const { POST } = await import('@/app/api/admin/users/import/validate/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/import/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          columnMapping: { name: 'Full Name', email: 'Email', role: 'Role' },
        }),
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.totalRows).toBe(3);
    expect(body.data.validRows).toBe(2);
    expect(body.data.duplicates).toHaveLength(1);
    expect(body.data.duplicates[0].reason).toBe('duplicate_in_batch');
  });

  it('validate step finds emails already in DB', async () => {
    await insertUser('existing-1', 'taken@example.com', 'viewer', ids.viewerRoleId);
    const csv = 'Full Name,Email,Role\nNew,new@example.com,viewer\nClash,taken@example.com,viewer\n';
    await seedUploadFromCsv('upload-3', 'admin-1', csv);

    const parseRes = await (await import('@/app/api/admin/users/import/parse/route')).POST(
      jsonRequest('http://localhost/api/admin/users/import/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId: 'upload-3' }),
      }),
    );
    const sessionId = (await parseRes.json()).data.sessionId;

    const { POST } = await import('@/app/api/admin/users/import/validate/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/import/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          columnMapping: { name: 'Full Name', email: 'Email', role: 'Role' },
        }),
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.validRows).toBe(1);
    expect(body.data.duplicates).toHaveLength(1);
    expect(body.data.duplicates[0].reason).toBe('already_exists');
  });

  it('validate step rejects invalid roles', async () => {
    const csv = 'Full Name,Email,Role\nAlice,alice@example.com,SUPERUSER\n';
    await seedUploadFromCsv('upload-4', 'admin-1', csv);

    const parseRes = await (await import('@/app/api/admin/users/import/parse/route')).POST(
      jsonRequest('http://localhost/api/admin/users/import/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId: 'upload-4' }),
      }),
    );
    const sessionId = (await parseRes.json()).data.sessionId;

    const { POST } = await import('@/app/api/admin/users/import/validate/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/import/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          columnMapping: { name: 'Full Name', email: 'Email', role: 'Role' },
        }),
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.validRows).toBe(0);
    expect(body.data.errors.find((e: { field: string }) => e.field === 'role')).toBeTruthy();
  });

  it('commit step inserts only the valid rows', async () => {
    const csv =
      'Full Name,Email,Role\nAlice,alice@example.com,viewer\nBad,not-an-email,viewer\nBob,bob@example.com,editor\n';
    await seedUploadFromCsv('upload-5', 'admin-1', csv);

    const parseRes = await (await import('@/app/api/admin/users/import/parse/route')).POST(
      jsonRequest('http://localhost/api/admin/users/import/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId: 'upload-5' }),
      }),
    );
    const sessionId = (await parseRes.json()).data.sessionId;

    await (await import('@/app/api/admin/users/import/validate/route')).POST(
      jsonRequest('http://localhost/api/admin/users/import/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          columnMapping: { name: 'Full Name', email: 'Email', role: 'Role' },
        }),
      }),
    );

    const { POST } = await import('@/app/api/admin/users/import/commit/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/import/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.inserted).toBe(2);
    expect(body.data.failed).toEqual([]);

    // Confirm rows are in the DB.
    const inserted = await db
      .select({ email: schema.users.email })
      .from(schema.users);
    const emails = inserted.map((r) => r.email);
    expect(emails).toContain('alice@example.com');
    expect(emails).toContain('bob@example.com');

    // Audit row written.
    const audits = await db.select().from(schema.auditLog);
    expect(audits.find((a) => a.action === 'data.imported')).toBeTruthy();
  });

  it('commit handles a race where another admin inserted the same email between validate and commit', async () => {
    const csv = 'Full Name,Email,Role\nAlice,alice@example.com,viewer\nBob,bob@example.com,editor\n';
    await seedUploadFromCsv('upload-6', 'admin-1', csv);

    const parseRes = await (await import('@/app/api/admin/users/import/parse/route')).POST(
      jsonRequest('http://localhost/api/admin/users/import/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId: 'upload-6' }),
      }),
    );
    const sessionId = (await parseRes.json()).data.sessionId;

    await (await import('@/app/api/admin/users/import/validate/route')).POST(
      jsonRequest('http://localhost/api/admin/users/import/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          columnMapping: { name: 'Full Name', email: 'Email', role: 'Role' },
        }),
      }),
    );

    // Simulate a race: another admin inserted alice@example.com between
    // validate and commit. The commit step's pre-flight should report it
    // and proceed with the rest.
    await insertUser('race-1', 'alice@example.com', 'viewer', ids.viewerRoleId);

    const { POST } = await import('@/app/api/admin/users/import/commit/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/import/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.inserted).toBe(1);
    expect(body.data.failed).toHaveLength(1);
    expect(body.data.failed[0].email).toBe('alice@example.com');
    expect(body.data.failed[0].reason).toBe('race_already_exists');
  });

  it('parse step as editor without data:import -> 403', async () => {
    sessionRef.current = { userId: 'editor-1', role: 'editor' };
    await seedUploadFromCsv('upload-403', 'editor-1', 'name,email,role\n');
    const { POST } = await import('@/app/api/admin/users/import/parse/route');
    const res = await POST(
      jsonRequest('http://localhost/api/admin/users/import/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId: 'upload-403' }),
      }),
    );
    expect(res.status).toBe(403);
  });
});

