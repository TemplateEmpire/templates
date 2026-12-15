/**
 * Storage abstraction for the uploads primitive.
 *
 * Two drivers ship with the template:
 *   - 'local'  — writes to ./uploads/<key> on the server process; served
 *                via /api/uploads/file/[...key]. Dev-friendly, zero developer config.
 *   - 's3'     — uses @aws-sdk/client-s3 (lazy-imported so the package isn't
 *                bundled when provider==='local'). Reads S3_BUCKET, S3_REGION,
 *                S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY from env.
 *
 * 'r2' and 'supabase' are S3-compatible — set provider='s3' and point
 * S3_ENDPOINT at the appropriate URL. The StorageProvider union still
 * accepts those two values so SITE_CONFIG.uploads.provider can document the
 * developer's intent; getStorageDriver() maps them to the s3 implementation.
 *
 * Domain templates compose against this abstraction rather than spinning up
 * their own upload pipeline.
 */
import { createReadStream } from 'fs';
import { mkdir, readFile, unlink, writeFile } from 'fs/promises';
import path from 'path';
import { contentDispositionAttachment } from '@/lib/http/content-disposition';

export type StorageProvider = 'local' | 's3' | 'r2' | 'supabase';

export interface UploadResult {
  /** Canonical storage key (e.g. 'uploads/abc123.png'). */
  key: string;
  /**
   * Public-or-signed URL. Local driver returns a relative path served by
   * /api/uploads/file/<key>; S3/R2/Supabase return a presigned GET URL.
   * Callers that need long-lived URLs should call getSignedUrl(key, ttl).
   */
  url: string;
  size: number;
  mimeType: string;
}

export interface SignedUrlOptions {
  filename?: string;
  mimeType?: string;
  asAttachment?: boolean;
}

export interface StorageDriver {
  upload(opts: { buffer: Buffer; key: string; mimeType: string }): Promise<UploadResult>;
  getSignedUrl(key: string, ttlSeconds: number, options?: SignedUrlOptions): Promise<string>;
  delete(key: string): Promise<void>;
  /** Read raw bytes (used by the local-serve route). May throw if not supported. */
  read?(key: string): Promise<{ buffer: Buffer; mimeType?: string }>;
}

// ─── Path-traversal guard ───────────────────────────────
// All keys must be relative, contain only safe characters, and never escape
// the uploads root. This is enforced both at write-time (local driver) and
// at read-time (local-serve route) so a malicious key like "../../etc/passwd"
// or "/etc/passwd" cannot reach the filesystem.
const SAFE_KEY_RE = /^[A-Za-z0-9._/-]+$/;

export function assertSafeStorageKey(key: string): void {
  if (!key || key.length > 512) {
    throw new Error('Invalid storage key (length)');
  }
  if (!SAFE_KEY_RE.test(key)) {
    throw new Error('Invalid storage key (characters)');
  }
  if (key.startsWith('/') || key.startsWith('\\')) {
    throw new Error('Invalid storage key (absolute)');
  }
  if (key.includes('..')) {
    throw new Error('Invalid storage key (traversal)');
  }
  if (key.includes('\0')) {
    throw new Error('Invalid storage key (null byte)');
  }
}

// ─── Local driver ───────────────────────────────────────
// Resolved per-call so tests can chdir() to tmpdirs and not pollute the
// repo root. In production the cwd is fixed (next start runs in /app).
function getLocalUploadsDir(): string {
  return path.join(process.cwd(), 'uploads');
}

function localKeyToFilePath(key: string): string {
  assertSafeStorageKey(key);
  const root = getLocalUploadsDir();
  const resolved = path.resolve(root, key);
  // Defence in depth: even after the regex check, ensure path.resolve didn't
  // somehow climb out of the uploads root.
  if (!resolved.startsWith(root + path.sep) && resolved !== root) {
    throw new Error('Invalid storage key (resolved path escape)');
  }
  return resolved;
}

const localDriver: StorageDriver = {
  async upload({ buffer, key, mimeType }) {
    const filepath = localKeyToFilePath(key);
    await mkdir(path.dirname(filepath), { recursive: true });
    await writeFile(filepath, buffer);
    return {
      key,
      url: `/api/uploads/file/${key}`,
      size: buffer.length,
      mimeType,
    };
  },
  async getSignedUrl(key) {
    assertSafeStorageKey(key);
    // Local driver has no notion of expiring URLs — the auth check happens at
    // /api/uploads/file/[...key] on each request. Return the canonical path.
    return `/api/uploads/file/${key}`;
  },
  async delete(key) {
    const filepath = localKeyToFilePath(key);
    await unlink(filepath).catch((err: NodeJS.ErrnoException) => {
      if (err.code !== 'ENOENT') throw err;
    });
  },
  async read(key) {
    const filepath = localKeyToFilePath(key);
    const buffer = await readFile(filepath);
    return { buffer };
  },
};

// ─── S3 driver (lazy) ───────────────────────────────────
// Lazy-imported so @aws-sdk/client-s3 (~3MB) isn't pulled into the server
// bundle when provider==='local'. Mirrors the lazy-import pattern in
// src/lib/auth/get-session.ts.

interface S3Env {
  bucket: string;
  region: string;
  endpoint?: string;
  accessKeyId: string;
  secretAccessKey: string;
}

function readS3Env(): S3Env {
  const bucket = process.env.S3_BUCKET ?? '';
  const region = process.env.S3_REGION ?? 'us-east-1';
  const endpoint = process.env.S3_ENDPOINT ?? '';
  const accessKeyId = process.env.S3_ACCESS_KEY_ID ?? '';
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY ?? '';
  if (!bucket || !accessKeyId || !secretAccessKey) {
    throw new Error(
      'S3 storage selected but S3_BUCKET / S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY are not set',
    );
  }
  return {
    bucket,
    region,
    endpoint: endpoint || undefined,
    accessKeyId,
    secretAccessKey,
  };
}

async function getS3Client() {
  const cfg = readS3Env();
  const { S3Client } = await import('@aws-sdk/client-s3');
  return {
    cfg,
    client: new S3Client({
      region: cfg.region,
      endpoint: cfg.endpoint,
      // R2 and many S3-compatibles require path-style addressing.
      forcePathStyle: Boolean(cfg.endpoint),
      credentials: {
        accessKeyId: cfg.accessKeyId,
        secretAccessKey: cfg.secretAccessKey,
      },
    }),
  };
}

const s3Driver: StorageDriver = {
  async upload({ buffer, key, mimeType }) {
    assertSafeStorageKey(key);
    const { client, cfg } = await getS3Client();
    const { PutObjectCommand } = await import('@aws-sdk/client-s3');
    await client.send(
      new PutObjectCommand({
        Bucket: cfg.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
      }),
    );
    // Return a short-lived signed URL by default; callers can request fresh
    // ones via getSignedUrl().
    const url = await s3Driver.getSignedUrl(key, 300, { mimeType });
    return { key, url, size: buffer.length, mimeType };
  },
  async getSignedUrl(key, ttlSeconds, options) {
    assertSafeStorageKey(key);
    const { client, cfg } = await getS3Client();
    const { GetObjectCommand } = await import('@aws-sdk/client-s3');
    const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner');
    const responseHeaders = {
      ResponseCacheControl: 'private, max-age=0, no-store',
      ...(options?.mimeType ? { ResponseContentType: options.mimeType } : {}),
      ...(options?.filename && options.asAttachment !== false
        ? { ResponseContentDisposition: contentDispositionAttachment(options.filename) }
        : {}),
    };
    return getSignedUrl(
      client,
      new GetObjectCommand({ Bucket: cfg.bucket, Key: key, ...responseHeaders }),
      { expiresIn: Math.max(60, Math.min(ttlSeconds, 7 * 24 * 3600)) },
    );
  },
  async delete(key) {
    assertSafeStorageKey(key);
    const { client, cfg } = await getS3Client();
    const { DeleteObjectCommand } = await import('@aws-sdk/client-s3');
    await client.send(new DeleteObjectCommand({ Bucket: cfg.bucket, Key: key }));
  },
};

// ─── Public API ─────────────────────────────────────────

/**
 * Returns the driver for a given provider.
 *
 * - 'local'                — on-disk driver (default). Dev-friendly.
 * - 's3' | 'r2' | 'supabase' — S3-compatible driver. Developers select one of
 *   the latter three to communicate intent and set S3_ENDPOINT to the
 *   matching service. The implementation is identical.
 */
export function getStorageDriver(provider: StorageProvider): StorageDriver {
  if (provider === 'local') return localDriver;
  return s3Driver;
}

/**
 * Generate a unique storage key for an upload.
 *
 * Key shape: `uploads/<userId-hash>/<random>.<ext>` so per-user buckets are
 * easy to enumerate at the storage layer (useful for DSAR exports) without
 * leaking the userId itself in URLs.
 */
export function buildStorageKey(opts: {
  userId: string;
  filename: string;
  mimeType: string;
}): string {
  const ext = extensionForMime(opts.mimeType, opts.filename);
  // 16 bytes random → 32-hex-char id; collision risk ≪ DB unique index anyway.
  const random = randomHex(16);
  // Hash the userId to a short 12-char prefix so the user partition isn't
  // directly enumerable from a URL but uploads still cluster per-user.
  const userPrefix = hashUserId(opts.userId);
  return `uploads/${userPrefix}/${random}${ext}`;
}

function randomHex(bytes: number): string {
  // Use crypto.randomBytes — available in Node and Edge runtimes via the
  // Web Crypto API. Stay on Node here since uploads run on Node routes.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { randomBytes } = require('crypto') as typeof import('crypto');
  return randomBytes(bytes).toString('hex');
}

function hashUserId(userId: string): string {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { createHash } = require('crypto') as typeof import('crypto');
  return createHash('sha256').update(userId).digest('hex').slice(0, 12);
}

const MIME_TO_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
  'video/mp4': '.mp4',
  'audio/mpeg': '.mp3',
  'application/zip': '.zip',
  'text/plain': '.txt',
};

function extensionForMime(mime: string, fallbackFilename: string): string {
  const known = MIME_TO_EXT[mime];
  if (known) return known;
  const ext = path.extname(fallbackFilename).toLowerCase();
  if (/^\.[a-z0-9]{1,8}$/.test(ext)) return ext;
  return '.bin';
}

// Re-export for tests / callers that need to stream local files.
export { getLocalUploadsDir };
export { createReadStream };
