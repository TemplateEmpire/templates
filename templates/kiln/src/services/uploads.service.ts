/**
 * Uploads service — owns the lifecycle for stored files.
 *
 * Every read/delete enforces userId ownership so multi-tenant templates do
 * not expose another tenant's files via a guessable upload id.
 *
 * Audit trail: createUpload + deleteUpload write `upload.created` /
 * `upload.deleted` rows to audit_log so user-driven file activity is visible
 * in compliance exports.
 */
import { v4 as uuidv4 } from 'uuid';
import { and, eq, sql } from 'drizzle-orm';
import { db, type AppDatabase } from '@/lib/db';
import { uploads } from '@/lib/db/schema';
import { logAction } from '@/services/audit.service';
import { logger } from '@/lib/logger';
import { AppError, NotFoundError } from '@/lib/errors';
import { SITE_CONFIG } from '@/lib/site-config';
import { getBillingEntitlements } from '@/lib/billing/billing-entitlements';
import {
  buildStorageKey,
  getStorageDriver,
  type StorageProvider,
} from '@/lib/uploads/storage';
import { validateUpload } from '@/lib/uploads/validation';

export interface UploadRecord {
  id: string;
  userId: string;
  filename: string;
  mimeType: string;
  size: number;
  storageKey: string;
  storageProvider: string;
  createdAt: string;
}

export interface CreateUploadOpts {
  userId: string;
  buffer: Buffer;
  filename: string;
  claimedMimeType: string;
  /** Optional context for audit log (IP, UA). */
  ipAddress?: string | null;
  userAgent?: string | null;
}

/** Default signed-URL TTL for non-local providers. Caller can override. */
const DEFAULT_SIGNED_URL_TTL_SECONDS = 5 * 60;
const DEFAULT_STORAGE_LIMIT_MB = 100;

type TransactionCallback = Parameters<AppDatabase['transaction']>[0];
type UploadTransaction = Parameters<TransactionCallback>[0];

function readSiteConfig() {
  const cfg = SITE_CONFIG.uploads;
  return {
    enabled: cfg.enabled,
    provider: cfg.provider as StorageProvider,
    maxSizeBytes: cfg.maxSizeBytes,
    allowedMimeTypes: cfg.allowedMimeTypes as string[] | '*',
  };
}

/**
 * Validate, store, and persist a new upload.
 *
 * @throws AppError(VALIDATION_ERROR, 400) if the buffer fails magic-byte /
 *   size / MIME-allowlist checks.
 * @throws AppError(UPLOADS_DISABLED, 403) if SITE_CONFIG.uploads.enabled is
 *   false.
 */
export async function createUpload(opts: CreateUploadOpts): Promise<UploadRecord> {
  const cfg = readSiteConfig();
  if (!cfg.enabled) {
    throw new AppError('UPLOADS_DISABLED', 'File uploads are disabled', 403);
  }

  const validation = validateUpload(opts.buffer, opts.claimedMimeType, {
    maxSizeBytes: cfg.maxSizeBytes,
    allowedMimeTypes: cfg.allowedMimeTypes,
  });
  if (!validation.ok || !validation.detectedMimeType) {
    throw new AppError(
      'VALIDATION_ERROR',
      validation.error ?? 'File validation failed',
      400,
    );
  }

  const detectedMimeType = validation.detectedMimeType;
  const storageKey = buildStorageKey({
    userId: opts.userId,
    filename: opts.filename,
    mimeType: detectedMimeType,
  });

  const id = uuidv4();
  const now = new Date().toISOString();
  const record: UploadRecord = {
    id,
    userId: opts.userId,
    filename: sanitiseFilename(opts.filename),
    mimeType: detectedMimeType,
    size: opts.buffer.length,
    storageKey,
    storageProvider: cfg.provider,
    createdAt: now,
  };

  const driver = getStorageDriver(cfg.provider);
  let uploaded = false;
  try {
    await db.transaction(async (tx) => {
      await lockUserForQuota(tx, opts.userId);
      await assertStoragePlanLimit(tx, opts.userId, opts.buffer.length);
      await driver.upload({
        buffer: opts.buffer,
        key: storageKey,
        mimeType: detectedMimeType,
      });
      uploaded = true;
      await tx.insert(uploads).values(record);
    });
  } catch (err) {
    if (uploaded) {
      // DB insert failed after the bytes are stored; best-effort cleanup.
      logger.error({ err, storageKey }, 'uploads: DB insert failed; deleting orphan blob');
      await driver.delete(storageKey).catch((delErr) =>
        logger.warn({ err: delErr, storageKey }, 'uploads: orphan cleanup failed'),
      );
    }
    throw err;
  }

  await logAction({
    userId: opts.userId,
    action: 'upload.created',
    entityType: 'upload',
    entityId: id,
    details: {
      filename: record.filename,
      mimeType: record.mimeType,
      size: record.size,
      provider: cfg.provider,
    },
    ipAddress: opts.ipAddress ?? null,
    userAgent: opts.userAgent ?? null,
  });

  return record;
}

async function lockUserForQuota(tx: UploadTransaction, userId: string): Promise<void> {
  await tx.execute(sql`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`);
}

async function assertStoragePlanLimit(
  tx: UploadTransaction,
  userId: string,
  incomingBytes: number,
): Promise<void> {
  const { limits } = await getBillingEntitlements(userId, tx);
  const storageLimitMb = limits.storageMb ?? DEFAULT_STORAGE_LIMIT_MB;
  const limitBytes = storageLimitMb * 1024 * 1024;

  const [storage] = await tx
    .select({ bytes: sql<number>`coalesce(sum(${uploads.size}), 0)` })
    .from(uploads)
    .where(eq(uploads.userId, userId))
    .limit(1);
  const currentBytes = Number(storage?.bytes ?? 0);

  if (currentBytes + incomingBytes > limitBytes) {
    throw new AppError(
      'PLAN_LIMIT_REACHED',
      `Your plan allows ${storageLimitMb} MB of stored uploads`,
      402,
    );
  }
}

/**
 * Read an upload row scoped to the requesting user. Returns null if the
 * row doesn't exist OR belongs to another user (no enumeration leak).
 */
export async function getUploadById(
  id: string,
  userId: string,
): Promise<UploadRecord | null> {
  const [row] = await db
    .select()
    .from(uploads)
    .where(and(eq(uploads.id, id), eq(uploads.userId, userId)))
    .limit(1);
  return row ?? null;
}

/**
 * Resolve a signed URL (or a local-driver path) for an upload the requesting
 * user owns. Throws NotFoundError if the upload doesn't exist or isn't owned
 * by the caller — same response as the genuine 404 to avoid enumeration.
 */
export async function getSignedUrlForUpload(
  id: string,
  userId: string,
  ttlSeconds = DEFAULT_SIGNED_URL_TTL_SECONDS,
): Promise<string> {
  const record = await getUploadById(id, userId);
  if (!record) throw new NotFoundError('Upload', id);
  return getSignedUrlForUploadRecord(record, ttlSeconds);
}

export async function getSignedUrlForUploadRecord(
  record: Pick<UploadRecord, 'storageKey' | 'storageProvider' | 'filename' | 'mimeType'>,
  ttlSeconds = DEFAULT_SIGNED_URL_TTL_SECONDS,
): Promise<string> {
  const driver = getStorageDriver(record.storageProvider as StorageProvider);
  return driver.getSignedUrl(record.storageKey, ttlSeconds, {
    filename: record.filename,
    mimeType: record.mimeType,
  });
}

/**
 * Delete an upload — removes the underlying object from storage AND the
 * database row. Idempotent: returns silently if the row is already gone.
 * Never deletes another user's upload.
 */
export async function deleteUpload(
  id: string,
  userId: string,
  ctx: { ipAddress?: string | null; userAgent?: string | null } = {},
): Promise<void> {
  const record = await getUploadById(id, userId);
  if (!record) {
    // Idempotent — silent success keeps callers simple. The audit log will
    // not show a `upload.deleted` for a no-op delete; this matches the
    // existing `account.delete` semantics elsewhere in the template.
    return;
  }

  const driver = getStorageDriver(record.storageProvider as StorageProvider);
  try {
    await driver.delete(record.storageKey);
  } catch (err) {
    logger.warn({ err, storageKey: record.storageKey }, 'uploads: storage delete failed');
    throw err;
  }

  await db.delete(uploads).where(and(eq(uploads.id, id), eq(uploads.userId, userId)));

  await logAction({
    userId,
    action: 'upload.deleted',
    entityType: 'upload',
    entityId: id,
    details: { filename: record.filename, mimeType: record.mimeType },
    ipAddress: ctx.ipAddress ?? null,
    userAgent: ctx.userAgent ?? null,
  });
}

/**
 * Delete every upload owned by a user. Used by account erasure so local/S3
 * objects do not outlive the deleted account.
 */
export async function deleteUploadsForUser(
  userId: string,
  ctx: { ipAddress?: string | null; userAgent?: string | null } = {},
): Promise<number> {
  const records = await db.select().from(uploads).where(eq(uploads.userId, userId));
  if (records.length === 0) return 0;

  for (const record of records) {
    const driver = getStorageDriver(record.storageProvider as StorageProvider);
    try {
      await driver.delete(record.storageKey);
    } catch (err) {
      logger.warn(
        { err, storageKey: record.storageKey },
        'uploads: storage delete failed during account erasure',
      );
      throw err;
    }
  }

  await db.delete(uploads).where(eq(uploads.userId, userId));

  await Promise.all(records.map((record) => logAction({
    userId,
    action: 'upload.deleted',
    entityType: 'upload',
    entityId: record.id,
    details: {
      filename: record.filename,
      mimeType: record.mimeType,
      reason: 'account_deletion',
    },
    ipAddress: ctx.ipAddress ?? null,
    userAgent: ctx.userAgent ?? null,
  })));

  return records.length;
}

// Strip path separators / control characters from the original filename so
// downloaded filenames don't carry "../../etc/passwd" or other shell-bait.
function sanitiseFilename(name: string): string {
  const trimmed = name.trim().slice(0, 255);
  // Strip path separators + control chars so the original filename can't
  // smuggle "../../etc/passwd" or shell metacharacters into Content-Disposition.
  const safe = trimmed.replace(/[<>:"/\\|?*]+/g, '_').replace(/[\x00-\x1F]+/g, '_');
  return safe || 'file';
}
