import { v4 as uuidv4 } from 'uuid';
import { and, eq, inArray, isNotNull, like, lt, or, sql } from 'drizzle-orm';
import { closeDb, db, type AppDatabase } from './index';
import {
  sessions,
  emailVerifications,
  passwordResets,
  magicLinks,
  users,
  auditLog,
  uploads,
  subscriptions,
  activities,
  rateLimits,
} from './schema';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';
import { getStorageDriver, type StorageProvider } from '@/lib/uploads/storage';
import { userRateLimitKeyFragments } from '@/lib/rate-limit-keys';
import {
  cancelStripeSubscriptionRowsForUser,
  deleteStripeCustomers,
  isCancellableStripeSubscriptionStatus,
} from '@/services/account-deletion.service';
import { sendDeletionWebhookBestEffort } from '@/services/deletion-webhook.service';

const HARD_DELETE_BATCH_SIZE = 100;
const HARD_DELETE_CLAIM_TIMEOUT_MS = 60 * 60 * 1000;

type TransactionCallback = Parameters<AppDatabase['transaction']>[0];
type CleanupTransaction = Parameters<TransactionCallback>[0];
type HardDeleteCandidate = { id: string; deletedAt: string | null };
type HardDeleteUploadRecord = {
  id: string;
  userId: string;
  filename: string;
  mimeType: string;
  storageKey: string;
  storageProvider: StorageProvider;
};
type CompletionWebhook = {
  userId: string;
  deletedAt: string;
};
type StripeSubscriptionsByUser = Map<string, Array<{ id: string; stripeSubscriptionId: string }>>;
type HardDeleteBatch = {
  expiring: HardDeleteCandidate[];
  uploadRecords: HardDeleteUploadRecord[];
  stripeCustomersByUser: Map<string, string[]>;
  stripeSubscriptionsByUser: StripeSubscriptionsByUser;
  claimStartedAt: string;
};

/**
 * Remove expired tokens, hard-delete soft-deleted users past the grace
 * window, and prune old audit log rows. Run periodically via cron or
 * `pnpm db:cleanup`.
 */
export async function cleanupExpiredTokens(): Promise<{
  sessions: number;
  emailVerifications: number;
  passwordResets: number;
  magicLinks: number;
}> {
  const now = new Date().toISOString();

  const result = await db.transaction(async (tx) => {
    const expiredSessions = await tx.delete(sessions).where(lt(sessions.expiresAt, now));
    const expiredVerifications = await tx
      .delete(emailVerifications)
      .where(lt(emailVerifications.expiresAt, now));
    const expiredResets = await tx.delete(passwordResets).where(lt(passwordResets.expiresAt, now));
    const expiredMagicLinks = await tx.delete(magicLinks).where(lt(magicLinks.expiresAt, now));

    return {
      sessions: expiredSessions.count ?? 0,
      emailVerifications: expiredVerifications.count ?? 0,
      passwordResets: expiredResets.count ?? 0,
      magicLinks: expiredMagicLinks.count ?? 0,
    };
  });

  logger.info(result, 'Expired token cleanup complete');
  return result;
}

/**
 * Hard-delete users whose `deletedAt` is older than the configured grace
 * window. The audit row is written before the delete so regulator evidence
 * survives the user FK becoming null.
 */
export async function hardDeleteExpiredAccounts(): Promise<{ deleted: number }> {
  const graceDays = SITE_CONFIG.compliance.deletionGraceDays;
  const cutoff = new Date(Date.now() - graceDays * 24 * 60 * 60 * 1000).toISOString();
  let totalDeleted = 0;

  while (true) {
    const batch = await selectHardDeleteBatch(cutoff);
    if (batch.expiring.length === 0) {
      break;
    }

    const expiringIds = batch.expiring.map((user) => user.id);
    const hardDeletedAt = new Date().toISOString();

    let result: { deleted: number; batchSize: number; completionWebhooks: CompletionWebhook[] };
    try {
      // External side effects are intentionally outside the DB transaction. The
      // claim marker prevents overlapping cleanup workers from selecting the same
      // users while still avoiding long-lived row locks around network IO.
      await Promise.all(batch.uploadRecords.map((record) => deleteStoredUploadObject(record)));
      await Promise.all(
        batch.expiring.map(async (user) => {
          await cancelStripeSubscriptionRowsForUser(
            user.id,
            batch.stripeSubscriptionsByUser.get(user.id) ?? [],
          );
          await deleteStripeCustomers(batch.stripeCustomersByUser.get(user.id) ?? []);
        }),
      );

      result = await db.transaction(async (tx) => {
        const eligible = await selectClaimedHardDeleteCandidates(
          tx,
          expiringIds,
          cutoff,
          batch.claimStartedAt,
        );
        if (eligible.length === 0) {
          return { deleted: 0, batchSize: batch.expiring.length, completionWebhooks: [] };
        }

        const eligibleIds = eligible.map((user) => user.id);
        const eligibleIdSet = new Set(eligibleIds);
        const eligibleUploadRecords = batch.uploadRecords.filter((record) =>
          eligibleIdSet.has(record.userId),
        );
        const eligibleStripeSubscriptionsByUser = filterStripeSubscriptionsByUser(
          batch.stripeSubscriptionsByUser,
          eligibleIdSet,
        );

        await markLockedStripeSubscriptionsCancelled(tx, eligibleStripeSubscriptionsByUser, hardDeletedAt);

        if (eligibleUploadRecords.length > 0) {
          await tx.insert(auditLog).values(
            eligibleUploadRecords.map((record) => ({
              id: uuidv4(),
              userId: record.userId,
              action: 'upload.deleted' as const,
              entityType: 'upload',
              entityId: record.id,
              details: JSON.stringify({
                filename: record.filename,
                mimeType: record.mimeType,
                reason: 'account_deletion',
              }),
              createdAt: hardDeletedAt,
            })),
          );
          await tx.delete(uploads).where(inArray(uploads.userId, eligibleIds));
        }

        await tx.delete(activities).where(inArray(activities.userId, eligibleIds));
        await tx.delete(rateLimits).where(
          or(
            ...eligibleIds.flatMap((userId) =>
              userRateLimitKeyFragments(userId).map((fragment) =>
                like(rateLimits.key, `%${fragment}%`),
              ),
            ),
          ),
        );

        await tx.insert(auditLog).values(
          eligible.map((u) => ({
            id: uuidv4(),
            userId: u.id,
            action: 'account.deletion_completed' as const,
            entityType: 'user',
            entityId: u.id,
            details: JSON.stringify({
              softDeletedAt: u.deletedAt,
              graceDays,
              hardDeletedAt,
            }),
            createdAt: hardDeletedAt,
          })),
        );

        const deletedRows = await tx
          .delete(users)
          .where(
            and(
              inArray(users.id, eligibleIds),
              isNotNull(users.deletedAt),
              eq(users.hardDeleteStartedAt, batch.claimStartedAt),
              lt(users.deletedAt, cutoff),
            ),
          )
          .returning({ id: users.id });
        const deletedIdSet = new Set(deletedRows.map((row) => row.id));
        const deleted = deletedIdSet.size;
        const completionWebhooks = eligible
          .filter((user) => deletedIdSet.has(user.id))
          .map((user) => ({ userId: user.id, deletedAt: hardDeletedAt }));

        logger.info({ deleted, graceDays, cutoff }, 'Hard-delete sweep batch complete');
        return { deleted, batchSize: batch.expiring.length, completionWebhooks };
      });
    } catch (error) {
      await releaseHardDeleteClaims(expiringIds, batch.claimStartedAt);
      throw error;
    }

    await Promise.all(
      result.completionWebhooks.map((webhook) =>
        sendDeletionWebhookBestEffort({
          userId: webhook.userId,
          event: 'account.deletion_completed',
          deletedAt: webhook.deletedAt,
        }),
      ),
    );

    totalDeleted += result.deleted;

    if (result.batchSize < HARD_DELETE_BATCH_SIZE) break;
  }

  if (totalDeleted > 0) {
    logger.info({ deleted: totalDeleted, graceDays, cutoff }, 'Hard-delete sweep complete');
  }
  return { deleted: totalDeleted };
}

async function selectHardDeleteBatch(cutoff: string): Promise<HardDeleteBatch> {
  const claimStartedAt = new Date().toISOString();
  const staleClaimCutoff = new Date(Date.now() - HARD_DELETE_CLAIM_TIMEOUT_MS).toISOString();

  return db.transaction(async (tx) => {
    const expiring = await selectHardDeleteCandidates(tx, cutoff, staleClaimCutoff);
    if (expiring.length === 0) {
      return {
        expiring,
        uploadRecords: [],
        stripeCustomersByUser: new Map<string, string[]>(),
        stripeSubscriptionsByUser: new Map<string, Array<{ id: string; stripeSubscriptionId: string }>>(),
        claimStartedAt,
      };
    }

    const expiringIds = expiring.map((user) => user.id);
    // Batched: two queries over the whole claimed batch (previously an N+1 loop
    // issuing two queries per user). Grouped by userId in JS via inArray.
    const stripeCustomersByUser = await getStripeCustomerIdsByUser(tx, expiringIds);
    const stripeSubscriptionsByUser = await getCancellableStripeSubscriptionsByUser(tx, expiringIds);
    await tx
      .update(users)
      .set({ hardDeleteStartedAt: claimStartedAt, updatedAt: claimStartedAt })
      .where(inArray(users.id, expiringIds));

    const uploadRecords = await tx
      .select({
        id: uploads.id,
        userId: uploads.userId,
        filename: uploads.filename,
        mimeType: uploads.mimeType,
        storageKey: uploads.storageKey,
        storageProvider: uploads.storageProvider,
      })
      .from(uploads)
      .where(inArray(uploads.userId, expiringIds));

    return {
      expiring,
      uploadRecords: uploadRecords.map((record) => ({
        ...record,
        storageProvider: parseStorageProvider(record.storageProvider),
      })),
      stripeCustomersByUser,
      stripeSubscriptionsByUser,
      claimStartedAt,
    };
  });
}

async function selectHardDeleteCandidates(
  tx: CleanupTransaction,
  cutoff: string,
  staleClaimCutoff: string,
): Promise<HardDeleteCandidate[]> {
  const rows = await tx.execute<HardDeleteCandidate>(sql`
    SELECT id, deleted_at AS "deletedAt"
    FROM users
    WHERE deleted_at IS NOT NULL
      AND deleted_at < ${cutoff}
      AND (
        hard_delete_started_at IS NULL
        OR hard_delete_started_at < ${staleClaimCutoff}
      )
    ORDER BY deleted_at, id
    LIMIT ${HARD_DELETE_BATCH_SIZE}
    FOR UPDATE SKIP LOCKED
  `);

  return rowsFromExecuteResult<HardDeleteCandidate>(rows);
}

async function selectClaimedHardDeleteCandidates(
  tx: CleanupTransaction,
  ids: string[],
  cutoff: string,
  claimStartedAt: string,
): Promise<HardDeleteCandidate[]> {
  if (ids.length === 0) return [];
  const idList = sql.join(ids.map((id) => sql`${id}`), sql`, `);
  const rows = await tx.execute<HardDeleteCandidate>(sql`
    SELECT id, deleted_at AS "deletedAt"
    FROM users
    WHERE id IN (${idList})
      AND deleted_at IS NOT NULL
      AND deleted_at < ${cutoff}
      AND hard_delete_started_at = ${claimStartedAt}
    ORDER BY deleted_at, id
    FOR UPDATE SKIP LOCKED
  `);

  return rowsFromExecuteResult<HardDeleteCandidate>(rows);
}

async function releaseHardDeleteClaims(ids: string[], claimStartedAt: string): Promise<void> {
  if (ids.length === 0) return;
  await db
    .update(users)
    .set({ hardDeleteStartedAt: null })
    .where(and(inArray(users.id, ids), eq(users.hardDeleteStartedAt, claimStartedAt)));
}

function rowsFromExecuteResult<T>(result: unknown): T[] {
  if (Array.isArray(result)) return result;

  if (result && typeof result === 'object' && 'rows' in result) {
    const rows = (result as { rows?: unknown }).rows;
    if (Array.isArray(rows)) return rows as T[];
  }

  return Array.from(result as Iterable<T>);
}

function parseStorageProvider(value: string): StorageProvider {
  if (value === 'local' || value === 's3' || value === 'r2' || value === 'supabase') {
    return value;
  }
  throw new Error(`Unknown upload storage provider: ${value}`);
}

function filterStripeSubscriptionsByUser(
  subscriptionsByUser: StripeSubscriptionsByUser,
  eligibleIdSet: Set<string>,
): StripeSubscriptionsByUser {
  return new Map(
    Array.from(subscriptionsByUser.entries()).filter(([userId]) => eligibleIdSet.has(userId)),
  );
}

async function getStripeCustomerIdsByUser(
  tx: CleanupTransaction,
  userIds: string[],
): Promise<Map<string, string[]>> {
  const byUser = new Map<string, string[]>();
  if (userIds.length === 0) return byUser;

  const rows = await tx
    .select({ userId: subscriptions.userId, stripeCustomerId: subscriptions.stripeCustomerId })
    .from(subscriptions)
    .where(inArray(subscriptions.userId, userIds));

  for (const row of rows) {
    if (!row.stripeCustomerId) continue;
    const existing = byUser.get(row.userId) ?? [];
    if (!existing.includes(row.stripeCustomerId)) existing.push(row.stripeCustomerId);
    byUser.set(row.userId, existing);
  }
  return byUser;
}

async function getCancellableStripeSubscriptionsByUser(
  tx: CleanupTransaction,
  userIds: string[],
): Promise<StripeSubscriptionsByUser> {
  const byUser: StripeSubscriptionsByUser = new Map();
  if (userIds.length === 0) return byUser;

  const rows = await tx
    .select({
      id: subscriptions.id,
      userId: subscriptions.userId,
      stripeSubscriptionId: subscriptions.stripeSubscriptionId,
      status: subscriptions.status,
    })
    .from(subscriptions)
    .where(
      and(inArray(subscriptions.userId, userIds), isNotNull(subscriptions.stripeSubscriptionId)),
    );

  for (const row of rows) {
    if (!row.stripeSubscriptionId || !isCancellableStripeSubscriptionStatus(row.status)) continue;
    const existing = byUser.get(row.userId) ?? [];
    existing.push({ id: row.id, stripeSubscriptionId: row.stripeSubscriptionId });
    byUser.set(row.userId, existing);
  }
  return byUser;
}

async function markLockedStripeSubscriptionsCancelled(
  tx: CleanupTransaction,
  subscriptionsByUser: StripeSubscriptionsByUser,
  cancelledAt: string,
): Promise<void> {
  const subscriptionIds = Array.from(subscriptionsByUser.values())
    .flat()
    .map((subscription) => subscription.id);

  if (subscriptionIds.length === 0) {
    return;
  }

  await tx
    .update(subscriptions)
    .set({ status: 'cancelled', cancelledAt, updatedAt: cancelledAt })
    .where(inArray(subscriptions.id, subscriptionIds));
}

/**
 * Prune audit_log rows older than `SITE_CONFIG.compliance.auditLogRetentionDays`.
 * Set retention to 0 in SITE_CONFIG to disable pruning entirely.
 */
export async function pruneAuditLog(): Promise<{ deleted: number }> {
  const retentionDays = SITE_CONFIG.compliance.auditLogRetentionDays;
  if (retentionDays <= 0) return { deleted: 0 };

  const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000).toISOString();
  const result = await db.delete(auditLog).where(sql`${auditLog.createdAt} < ${cutoff}`);
  const deleted = result.count ?? 0;
  if (deleted > 0) {
    logger.info({ deleted, retentionDays, cutoff }, 'Audit log pruning complete');
  }
  return { deleted };
}

/** Runs every cleanup task in a single invocation; wire this to a single daily cron. */
export async function runAllCleanup(): Promise<{
  expiredTokens: Awaited<ReturnType<typeof cleanupExpiredTokens>>;
  hardDeletedAccounts: Awaited<ReturnType<typeof hardDeleteExpiredAccounts>>;
  prunedAuditLog: Awaited<ReturnType<typeof pruneAuditLog>>;
}> {
  const expiredTokens = await cleanupExpiredTokens();
  const hardDeletedAccounts = await hardDeleteExpiredAccounts();
  const prunedAuditLog = await pruneAuditLog();
  return { expiredTokens, hardDeletedAccounts, prunedAuditLog };
}

// CLI entrypoint: pnpm db:cleanup
const isMain = process.argv[1]?.includes('cleanup');
async function main(): Promise<void> {
  try {
    const result = await runAllCleanup();
    logger.info({ result }, 'Database cleanup complete');
  } catch (error) {
    logger.error({ err: error }, 'Database cleanup failed');
    process.exitCode = 1;
  } finally {
    try {
      await closeDb();
    } catch (error) {
      logger.error({ err: error }, 'Failed to close database connection after cleanup');
      process.exitCode = 1;
    }
  }
}

if (isMain) {
  void main();
}

async function deleteStoredUploadObject(record: {
  storageKey: string;
  storageProvider: StorageProvider;
}): Promise<void> {
  const driver = getStorageDriver(record.storageProvider);
  try {
    await driver.delete(record.storageKey);
  } catch (err) {
    logger.warn(
      { err, storageKey: record.storageKey },
      'Upload storage cleanup failed; hard-delete will retry on the next sweep',
    );
    throw err;
  }
}
