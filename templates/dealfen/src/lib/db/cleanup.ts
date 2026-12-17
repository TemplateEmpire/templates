import { v4 as uuidv4 } from 'uuid';
import { and, isNotNull, lt, sql } from 'drizzle-orm';
import { db } from './index';
import { sessions, emailVerifications, passwordResets, magicLinks, users, auditLog } from './schema';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

/**
 * Remove expired tokens, hard-delete soft-deleted users past the grace
 * window, and prune old audit log rows. Run periodically via cron or
 * `pnpm db:cleanup`.
 *
 * Schedules:
 *   - Token cleanup: every hour. Safe to run more often.
 *   - Hard-delete sweep: every 24h. The grace window is `SITE_CONFIG.compliance.deletionGraceDays`.
 *   - Audit log pruning: every 24h. Retention is `SITE_CONFIG.compliance.auditLogRetentionDays`.
 *     Set to 0 in SITE_CONFIG to disable retention pruning.
 */
export async function cleanupExpiredTokens(): Promise<void> {
  const now = new Date().toISOString();

  try {
    const result = await db.transaction(async (tx) => {
      const expiredSessions = await tx.delete(sessions)
        .where(lt(sessions.expiresAt, now));

      const expiredVerifications = await tx.delete(emailVerifications)
        .where(lt(emailVerifications.expiresAt, now));

      const expiredResets = await tx.delete(passwordResets)
        .where(lt(passwordResets.expiresAt, now));

      const expiredMagicLinks = await tx.delete(magicLinks)
        .where(lt(magicLinks.expiresAt, now));

      return {
        sessions: expiredSessions.count,
        emailVerifications: expiredVerifications.count,
        passwordResets: expiredResets.count,
        magicLinks: expiredMagicLinks.count,
      };
    });

    logger.info(result, 'Expired token cleanup complete');
  } catch (error) {
    logger.error({ error }, 'Expired token cleanup failed');
  }
}

/**
 * Hard-delete users whose `deletedAt` is older than the configured grace
 * window. Soft-delete is the user-facing operation (sets `deletedAt`,
 * anonymises PII columns). The hard-delete sweep removes the row entirely
 * after the grace window expires, satisfying GDPR Art 17 (right to erasure)
 * within the documented 30-day window while still leaving the user a chance
 * to recover their account.
 *
 * Cascading deletes (sessions, oauth, etc.) are handled by the FK constraints
 * already declared in `schema.ts`. The audit_log entry is preserved (`onDelete:
 * 'set null'`) so the deletion is auditable for developers responding to regulator
 * questions.
 */
export async function hardDeleteExpiredAccounts(): Promise<{ deleted: number }> {
  const graceDays = SITE_CONFIG.compliance.deletionGraceDays;
  // 0 = immediate hard-delete (NOT recommended; SITE_CONFIG documents this).
  const cutoff = new Date(Date.now() - graceDays * 24 * 60 * 60 * 1000).toISOString();

  try {
    // Two steps in a single transaction: first SELECT the user ids that are
    // about to be hard-deleted, then INSERT one `account.deletion_completed`
    // audit row per id BEFORE the actual DELETE. This way developers responding
    // to a regulator can prove every deletion completed and when, even
    // though the users row itself is gone afterwards. The audit_log FK is
    // `ON DELETE SET NULL` so the row survives the user delete.
    return await db.transaction(async (tx) => {
      const expiring = await tx
        .select({ id: users.id, deletedAt: users.deletedAt })
        .from(users)
        .where(and(isNotNull(users.deletedAt), lt(users.deletedAt, cutoff)));

      if (expiring.length === 0) return { deleted: 0 };

      const auditNow = new Date().toISOString();
      await tx.insert(auditLog).values(
        expiring.map((u) => ({
          id: uuidv4(),
          userId: u.id,
          action: 'account.deletion_completed' as const,
          entityType: 'user',
          entityId: u.id,
          details: JSON.stringify({
            softDeletedAt: u.deletedAt,
            graceDays,
            hardDeletedAt: auditNow,
          }),
          createdAt: auditNow,
        })),
      );

      const result = await tx
        .delete(users)
        .where(and(isNotNull(users.deletedAt), lt(users.deletedAt, cutoff)));
      const deleted = result.count ?? expiring.length;

      logger.info({ deleted, graceDays, cutoff }, 'Hard-delete sweep complete');
      return { deleted };
    });
  } catch (error) {
    logger.error({ error }, 'Hard-delete sweep failed');
    return { deleted: 0 };
  }
}

/**
 * Prune audit_log rows older than `SITE_CONFIG.compliance.auditLogRetentionDays`.
 * Set retention to 0 in SITE_CONFIG to disable pruning entirely.
 */
export async function pruneAuditLog(): Promise<{ deleted: number }> {
  const retentionDays = SITE_CONFIG.compliance.auditLogRetentionDays;
  if (retentionDays <= 0) return { deleted: 0 };

  const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000).toISOString();
  try {
    const result = await db.delete(auditLog).where(sql`${auditLog.createdAt} < ${cutoff}`);
    const deleted = result.count ?? 0;
    if (deleted > 0) {
      logger.info({ deleted, retentionDays, cutoff }, 'Audit log pruning complete');
    }
    return { deleted };
  } catch (error) {
    logger.error({ error }, 'Audit log pruning failed');
    return { deleted: 0 };
  }
}

/** Runs every cleanup task in a single invocation — wire this to a single daily cron. */
export async function runAllCleanup(): Promise<void> {
  await cleanupExpiredTokens();
  await hardDeleteExpiredAccounts();
  await pruneAuditLog();
}

// CLI entrypoint: pnpm db:cleanup
const isMain = process.argv[1]?.includes('cleanup');
if (isMain) {
  void runAllCleanup();
}
