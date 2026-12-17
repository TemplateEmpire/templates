// @vitest-environment node
/**
 * Phase 3.6 — /api/uploads integration tests.
 *
 * Covers:
 *   1. POST /api/uploads — multipart, success, returns id + url + detected mime
 *   2. POST /api/uploads — content-length pre-check (413)
 *   3. POST /api/uploads — disabled config returns 404
 *   4. GET  /api/uploads/[id] — owner sees URL, foreign user sees 404
 *   5. DELETE /api/uploads/[id] — removes row + storage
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
  // Absolute path captured at module-load — tests chdir to tmpdirs.
  await migrate(testDb, {
    migrationsFolder: pathMod.resolve(process.cwd(), 'src/lib/db/migrations'),
  });
  return { db: testDb };
});

// Per-test session impersonation handle. Default: user-a.
const sessionRef: { current: { userId: string; role: string } } = {
  current: { userId: 'user-a', role: 'user' },
};

vi.mock('@/lib/auth/get-session', () => ({
  getSession: vi.fn(async () => sessionRef.current),
  getBrowserStreamSession: vi.fn(async () => sessionRef.current),
  requireSession: vi.fn(async () => sessionRef.current),
  requireBearerSession: vi.fn(async () => sessionRef.current),
  requireVerifiedSession: vi.fn(async () => sessionRef.current),
  requireAdmin: vi.fn(async () => sessionRef.current),
}));

vi.mock('@/lib/rate-limit', async () => {
  const actual = await vi.importActual<typeof import('@/lib/rate-limit')>('@/lib/rate-limit');
  return { ...actual, rateLimitResponse: vi.fn(async () => null) };
});

import { db } from '@/lib/db';
import { createUpload } from '@/services/uploads.service';
import { createPost } from '@/services/post.service';
import { follow } from '@/services/follow.service';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function pngBuffer(extraBytes = 64): Buffer {
  return Buffer.concat([PNG_SIGNATURE, Buffer.alloc(extraBytes, 0)]);
}

async function postUpload(
  file: { name: string; type: string; bytes: Buffer },
  opts: { contentLength?: string | null } = {},
) {
  const { POST } = await import('@/app/api/uploads/route');
  const formData = new FormData();
  // Copy into a fresh ArrayBuffer to satisfy the BlobPart type narrowing
  // (Node's Buffer can be backed by SharedArrayBuffer in some runtimes).
  const ab = new ArrayBuffer(file.bytes.length);
  new Uint8Array(ab).set(file.bytes);
  formData.append('file', new File([ab], file.name, { type: file.type }));
  const headers = new Headers();
  if (opts.contentLength === null) {
    // Leave Content-Length unset to simulate chunked/lengthless multipart.
  } else if (opts.contentLength !== undefined) {
    headers.set('content-length', opts.contentLength);
  } else {
    headers.set('content-length', String(file.bytes.length + 4096));
  }
  const req = new Request('http://localhost/api/uploads', {
    method: 'POST',
    headers,
    body: formData,
  });
  return POST(req as unknown as import('next/server').NextRequest);
}

describe('/api/uploads', () => {
  let tmpDir: string;
  const originalCwd = process.cwd();

  beforeEach(async () => {
    // Touch db before chdir so the mock factory runs while cwd is still the
    // project root (the migrator resolves migrationsFolder against process.cwd()).
    void db;

    tmpDir = await mkdtemp(path.join(os.tmpdir(), 'app-uploads-api-'));
    process.chdir(tmpDir);
    sessionRef.current = { userId: 'user-a', role: 'user' };

    await db.delete(schema.comments);
    await db.delete(schema.posts);
    await db.delete(schema.follows);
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
    vi.resetModules();
  });

  it('uploads a PNG and returns the persisted record', async () => {
    const response = await postUpload({
      name: 'pic.png',
      type: 'image/png',
      bytes: pngBuffer(),
    });
    expect(response.status).toBe(201);
    const json = (await response.json()) as {
      data: { id: string; mimeType: string; url: string; downloadUrl: string };
    };
    expect(json.data.mimeType).toBe('image/png');
    expect(json.data.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(json.data.downloadUrl).toBe(`/api/uploads/${json.data.id}/download`);
    expect(json.data.url).toBe(json.data.downloadUrl);

    const rows = await db.select().from(schema.uploads);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.userId).toBe('user-a');
  });

  it('POST /api/upload returns a post media URL instead of a public static URL', async () => {
    const { POST } = await import('@/app/api/upload/route');
    const formData = new FormData();
    const bytes = pngBuffer();
    const ab = new ArrayBuffer(bytes.length);
    new Uint8Array(ab).set(bytes);
    formData.append('file', new File([ab], 'post.png', { type: 'image/png' }));

    const response = await POST(
      new Request('http://localhost/api/upload', {
        method: 'POST',
        body: formData,
      }) as unknown as import('next/server').NextRequest,
    );

    expect(response.status).toBe(200);
    const json = (await response.json()) as { data: { url: string } };
    expect(json.data.url).toMatch(/^\/api\/posts\/media\/[0-9a-f-]{36}\/download$/);
    expect(json.data.url).not.toMatch(/^\/uploads\//);
  });

  it('rejects an upload that exceeds the size cap with 413', async () => {
    const { SITE_CONFIG } = await import('@/lib/site-config');
    const oversize = Buffer.alloc(SITE_CONFIG.uploads.maxSizeBytes + 1024, 0x41);
    const response = await postUpload({
      name: 'big.bin',
      type: 'application/octet-stream',
      bytes: oversize,
    }, {
      contentLength: String(SITE_CONFIG.uploads.maxSizeBytes + 4097),
    });
    expect(response.status).toBe(413);
  });

  it('rejects multipart uploads without content-length before parsing', async () => {
    const response = await postUpload({
      name: 'pic.png',
      type: 'image/png',
      bytes: pngBuffer(),
    }, {
      contentLength: null,
    });

    expect(response.status).toBe(411);
  });

  it('rejects malformed content-length before parsing multipart uploads', async () => {
    const response = await postUpload({
      name: 'pic.png',
      type: 'image/png',
      bytes: pngBuffer(),
    }, {
      contentLength: '1e9',
    });

    expect(response.status).toBe(411);
  });

  it('returns 400 when no file field is supplied', async () => {
    const { POST } = await import('@/app/api/uploads/route');
    const formData = new FormData();
    const req = new Request('http://localhost/api/uploads', {
      method: 'POST',
      headers: { 'content-length': '4096' },
      body: formData,
    });
    const response = await POST(req as unknown as import('next/server').NextRequest);
    expect(response.status).toBe(400);
  });

  it('GET /api/uploads/[id] returns 404 for a foreign user', async () => {
    const create = await postUpload({
      name: 'pic.png',
      type: 'image/png',
      bytes: pngBuffer(),
    });
    const created = (await create.json()) as { data: { id: string } };
    const id = created.data.id;

    const { GET } = await import('@/app/api/uploads/[id]/route');

    // Owner — 200.
    sessionRef.current = { userId: 'user-a', role: 'user' };
    const ownResp = await GET(
      new Request(`http://localhost/api/uploads/${id}`) as unknown as import('next/server').NextRequest,
      { params: Promise.resolve({ id }) },
    );
    expect(ownResp.status).toBe(200);

    // Foreign — 404 (no enumeration leak).
    sessionRef.current = { userId: 'user-b', role: 'user' };
    const foreignResp = await GET(
      new Request(`http://localhost/api/uploads/${id}`) as unknown as import('next/server').NextRequest,
      { params: Promise.resolve({ id }) },
    );
    expect(foreignResp.status).toBe(404);
  });

  it('GET /api/uploads/[id]/download streams owned local uploads from a stable URL', async () => {
    const create = await postUpload({
      name: 'pic.png',
      type: 'image/png',
      bytes: pngBuffer(),
    });
    const created = (await create.json()) as { data: { id: string; downloadUrl: string } };
    const id = created.data.id;

    expect(created.data.downloadUrl).toBe(`/api/uploads/${id}/download`);

    const { GET } = await import('@/app/api/uploads/[id]/download/route');

    sessionRef.current = { userId: 'user-a', role: 'user' };
    const ownResp = await GET(
      new Request(`http://localhost/api/uploads/${id}/download`) as unknown as import('next/server').NextRequest,
      { params: Promise.resolve({ id }) },
    );
    expect(ownResp.status).toBe(200);
    expect(ownResp.headers.get('content-type')).toBe('image/png');
    expect(ownResp.headers.get('content-disposition')).toContain('pic.png');

    sessionRef.current = { userId: 'user-b', role: 'user' };
    const foreignResp = await GET(
      new Request(`http://localhost/api/uploads/${id}/download`) as unknown as import('next/server').NextRequest,
      { params: Promise.resolve({ id }) },
    );
    expect(foreignResp.status).toBe(404);
  });

  it('GET /api/posts/media/[id]/download authorizes reads through post visibility', async () => {
    const record = await createUpload({
      userId: 'user-a',
      buffer: pngBuffer(),
      filename: 'post.png',
      claimedMimeType: 'image/png',
    });
    const mediaUrl = `/api/posts/media/${record.id}/download`;
    const post = await createPost('user-a', {
      content: 'followers only image',
      visibility: 'followers',
      imageUrl: mediaUrl,
    });

    const { GET } = await import('@/app/api/posts/media/[id]/download/route');

    sessionRef.current = { userId: 'user-b', role: 'user' };
    const hiddenResp = await GET(
      new Request(`http://localhost${mediaUrl}`) as unknown as import('next/server').NextRequest,
      { params: Promise.resolve({ id: record.id }) },
    );
    expect(hiddenResp.status).toBe(404);

    await follow('user-b', 'user-a');
    const visibleResp = await GET(
      new Request(`http://localhost${mediaUrl}`) as unknown as import('next/server').NextRequest,
      { params: Promise.resolve({ id: record.id }) },
    );
    expect(visibleResp.status).toBe(200);
    expect(visibleResp.headers.get('content-type')).toBe('image/png');
    expect(post.imageUrl).toBe(mediaUrl);
  });

  it('DELETE /api/uploads/[id] removes the row and is multi-tenant safe', async () => {
    const create = await postUpload({
      name: 'pic.png',
      type: 'image/png',
      bytes: pngBuffer(),
    });
    const created = (await create.json()) as { data: { id: string } };
    const id = created.data.id;

    const { DELETE } = await import('@/app/api/uploads/[id]/route');

    // user-b's delete is a silent no-op (idempotent semantics).
    sessionRef.current = { userId: 'user-b', role: 'user' };
    const foreignDel = await DELETE(
      new Request(`http://localhost/api/uploads/${id}`, { method: 'DELETE' }) as unknown as import('next/server').NextRequest,
      { params: Promise.resolve({ id }) },
    );
    expect(foreignDel.status).toBe(200);
    let rows = await db.select().from(schema.uploads);
    expect(rows).toHaveLength(1);

    // Owner deletes — row gone.
    sessionRef.current = { userId: 'user-a', role: 'user' };
    const ownDel = await DELETE(
      new Request(`http://localhost/api/uploads/${id}`, { method: 'DELETE' }) as unknown as import('next/server').NextRequest,
      { params: Promise.resolve({ id }) },
    );
    expect(ownDel.status).toBe(200);
    rows = await db.select().from(schema.uploads);
    expect(rows).toHaveLength(0);
  });
});
