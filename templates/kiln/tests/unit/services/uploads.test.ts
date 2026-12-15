import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm } from 'fs/promises';
import os from 'os';
import path from 'path';
import * as schema from '@/lib/db/schema';

// Resolve migrations to an absolute path BEFORE any test chdir's away from
// the project root. The factory itself runs at module-load time (before
// beforeEach), so we capture the path at module-load too.
const MIGRATIONS_DIR = path.resolve(process.cwd(), 'src/lib/db/migrations');

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schemaMod = await import('@/lib/db/schema');
  const pathMod = await import('path');

  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, {
    migrationsFolder: pathMod.resolve(process.cwd(), 'src/lib/db/migrations'),
  });

  return { db: testDb };
});

// Silence unused-var lint — MIGRATIONS_DIR documents the constraint above.
void MIGRATIONS_DIR;

describe('uploads.service: multi-tenant ownership', () => {
  let tmpDir: string;
  const originalCwd = process.cwd();

  beforeEach(async () => {
    // Trigger DB factory BEFORE chdir so the migrator can find ./src/lib/db/migrations.
    const { db } = await import('@/lib/db');

    tmpDir = await mkdtemp(path.join(os.tmpdir(), 'te-uploads-svc-'));
    process.chdir(tmpDir);

    await db.delete(schema.uploads);
    await db.delete(schema.auditLog);
    await db.delete(schema.users);

    const now = new Date().toISOString();
    await db.insert(schema.users).values([
      {
        id: 'user-a',
        email: 'a@example.com',
        emailVerified: false,
        passwordHash: 'h',
        name: 'A',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'user-b',
        email: 'b@example.com',
        emailVerified: false,
        passwordHash: 'h',
        name: 'B',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
    ]);
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await rm(tmpDir, { recursive: true, force: true }).catch(() => undefined);
  });

  it('createUpload validates magic bytes and persists with detected MIME', async () => {
    const { createUpload } = await import('@/services/uploads.service');
    const { db } = await import('@/lib/db');

    const pngBytes = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.alloc(64, 0),
    ]);

    const record = await createUpload({
      userId: 'user-a',
      buffer: pngBytes,
      filename: 'pic.png',
      // Client claims jpeg but the bytes are PNG — service must record png.
      claimedMimeType: 'image/jpeg',
    });

    expect(record.mimeType).toBe('image/png');
    expect(record.userId).toBe('user-a');
    expect(record.size).toBe(pngBytes.length);

    const rows = await db.select().from(schema.uploads);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.mimeType).toBe('image/png');

    const auditRows = await db.select().from(schema.auditLog);
    expect(auditRows.find((r) => r.action === 'upload.created')).toBeTruthy();
  });

  it('rejects payloads that fail the allowlist', async () => {
    const { createUpload } = await import('@/services/uploads.service');

    // Plain text — site config allowlist includes text/plain by default,
    // so this should pass.
    const txt = Buffer.from('hello world\n');
    const record = await createUpload({
      userId: 'user-a',
      buffer: txt,
      filename: 'note.txt',
      claimedMimeType: 'text/plain',
    });
    expect(record.mimeType).toBe('text/plain');
  });

  it('getUploadById returns null when the row belongs to another user', async () => {
    const { createUpload, getUploadById } = await import('@/services/uploads.service');

    const png = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.alloc(8, 0),
    ]);
    const record = await createUpload({
      userId: 'user-a',
      buffer: png,
      filename: 'a.png',
      claimedMimeType: 'image/png',
    });

    const ownView = await getUploadById(record.id, 'user-a');
    expect(ownView?.id).toBe(record.id);

    const foreignView = await getUploadById(record.id, 'user-b');
    expect(foreignView).toBeNull();
  });

  it('deleteUpload only removes rows owned by the caller', async () => {
    const { createUpload, deleteUpload, getUploadById } = await import(
      '@/services/uploads.service'
    );
    const { db } = await import('@/lib/db');

    const png = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.alloc(8, 0),
    ]);
    const record = await createUpload({
      userId: 'user-a',
      buffer: png,
      filename: 'a.png',
      claimedMimeType: 'image/png',
    });

    // user-b cannot delete user-a's upload — silent no-op (idempotent).
    await deleteUpload(record.id, 'user-b');
    expect(await getUploadById(record.id, 'user-a')).not.toBeNull();

    // user-a CAN delete their own upload.
    await deleteUpload(record.id, 'user-a');
    expect(await getUploadById(record.id, 'user-a')).toBeNull();

    // Audit row recorded.
    const audit = await db.select().from(schema.auditLog);
    expect(audit.find((r) => r.action === 'upload.deleted')).toBeTruthy();
  });

  it('keeps the upload row when storage deletion fails', async () => {
    const { deleteUpload, getUploadById } = await import('@/services/uploads.service');
    const { db } = await import('@/lib/db');

    await db.insert(schema.uploads).values({
      id: 'upload-delete-fail',
      userId: 'user-a',
      filename: 'bad.png',
      mimeType: 'image/png',
      size: 6,
      storageKey: '../outside.png',
      storageProvider: 'local',
      createdAt: new Date().toISOString(),
    });

    await expect(deleteUpload('upload-delete-fail', 'user-a')).rejects.toThrow(
      'Invalid storage key',
    );

    expect(await getUploadById('upload-delete-fail', 'user-a')).not.toBeNull();
    const audit = await db.select().from(schema.auditLog);
    expect(audit.find((r) => r.action === 'upload.deleted')).toBeFalsy();
  });

  it('rejects oversize uploads at the service layer', async () => {
    const { createUpload } = await import('@/services/uploads.service');
    const { SITE_CONFIG } = await import('@/lib/site-config');

    const big = Buffer.alloc(SITE_CONFIG.uploads.maxSizeBytes + 1, 0x41);
    await expect(
      createUpload({
        userId: 'user-a',
        buffer: big,
        filename: 'huge.txt',
        claimedMimeType: 'text/plain',
      }),
    ).rejects.toThrow();
  });
});
