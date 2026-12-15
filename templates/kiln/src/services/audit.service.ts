/**
 * Audit logging service — records user activity for compliance dashboards.
 * logAction() is called from route handlers. queryAuditLogs() powers the audit log viewer.
 */
import { v4 as uuidv4 } from 'uuid';
import { eq, and, sql, count, gte } from 'drizzle-orm';
import { db } from '@/lib/db';
import { auditLog } from '@/lib/db/schema';
import { logger } from '@/lib/logger';

function safeJsonParse<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    logger.error({ value: value.slice(0, 100) }, 'Malformed JSON in audit log details');
    return fallback;
  }
}

export type AuditAction =
  | 'user.register'
  | 'user.login'
  | 'user.login_failed'
  | 'user.logout'
  | 'user.email.change'
  | 'user.email_verify'
  | 'user.profile.update'
  | 'user.password.change'
  | 'user.password.reset'
  | 'user.avatar.upload'
  | 'user.delete'
  | 'account.deletion_requested'
  | 'account.deletion_completed'
  | 'account.deletion_restored'
  | 'data_export.requested'
  | 'data_export.delivered'
  | 'consent.updated'
  | 'oauth.link'
  | 'oauth.link.blocked'
  | 'oauth.unlink'
  | 'subscription.created'
  | 'subscription.updated'
  | 'subscription.cancelled'
  | 'api_key.created'
  | 'api_key.revoked'
  | 'webhook.created'
  | 'webhook.updated'
  | 'webhook.deleted'
  | 'notification.preferences_updated'
  | 'upload.created'
  | 'upload.deleted'
  // Entity-scoped activity timeline. Recording an activity is
  // user-meaningful, not strictly compliance-grade. The action exists for
  // developer flexibility (e.g. to mirror activity events into audit_log when
  // their compliance regime requires it) but is NOT emitted by the default
  // `recordActivity` path.
  | 'activity.recorded';

export interface AuditContext {
  userId?: string | null;
  action: AuditAction;
  entityType?: string;
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function logAction(ctx: AuditContext): Promise<void> {
  try {
    await db.insert(auditLog)
      .values({
        id: uuidv4(),
        userId: ctx.userId ?? null,
        action: ctx.action,
        entityType: ctx.entityType ?? null,
        entityId: ctx.entityId ?? null,
        details: ctx.details ? JSON.stringify(ctx.details) : null,
        ipAddress: ctx.ipAddress ?? null,
        userAgent: ctx.userAgent ?? null,
        createdAt: new Date().toISOString(),
      });
  } catch (error) {
    logger.error({ err: error, action: ctx.action }, 'Failed to write audit log');
  }
}

// ─── Query ────────────────────────────────────────────────

interface AuditQueryFilters {
  userId?: string;
  q?: string;
  action?: string;
  entityType?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
}

export async function queryAuditLogs(filters: AuditQueryFilters): Promise<{
  items: {
    details: null;
    id: string;
    userId: string | null;
    action: string;
    entityType: string | null;
    entityId: string | null;
    ipAddress: string | null;
    createdAt: string;
  }[];
  meta: { total: number; page: number; limit: number; hasMore: boolean };
}> {
  const conditions = [];

  if (filters.userId) {
    conditions.push(eq(auditLog.userId, filters.userId));
  }

  if (filters.q) {
    // Escape LIKE metacharacters (\ % _) so a query such as "%%%%" is matched
    // literally instead of forcing a full-table wildcard scan (DoS vector).
    const escaped = filters.q.toLowerCase().replace(/[\\%_]/g, (ch) => `\\${ch}`);
    const q = `%${escaped}%`;
    conditions.push(sql`(
      lower(${auditLog.action}) like ${q} escape '\\'
      or lower(coalesce(${auditLog.entityType}, '')) like ${q} escape '\\'
      or lower(coalesce(${auditLog.entityId}, '')) like ${q} escape '\\'
      or lower(coalesce(${auditLog.ipAddress}, '')) like ${q} escape '\\'
    )`);
  }

  if (filters.action) {
    conditions.push(eq(auditLog.action, filters.action));
  }
  if (filters.entityType) {
    conditions.push(eq(auditLog.entityType, filters.entityType));
  }
  if (filters.from) {
    conditions.push(gte(auditLog.createdAt, filters.from));
  }
  if (filters.to) {
    conditions.push(sql`${auditLog.createdAt} <= ${filters.to}`);
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const offset = (filters.page - 1) * filters.limit;

  const items = await db
    .select({
      id: auditLog.id,
      userId: auditLog.userId,
      action: auditLog.action,
      entityType: auditLog.entityType,
      entityId: auditLog.entityId,
      details: auditLog.details,
      ipAddress: auditLog.ipAddress,
      createdAt: auditLog.createdAt,
    })
    .from(auditLog)
    .where(where)
    .orderBy(sql`${auditLog.createdAt} DESC`, sql`${auditLog.id} DESC`)
    .limit(filters.limit)
    .offset(offset);

  const [totalResult] = await db.select({ count: count() }).from(auditLog).where(where).limit(1);
  const total = totalResult?.count ?? 0;

  return {
    items: items.map((item) => ({
      ...item,
      details: item.details ? safeJsonParse(item.details, null) : null,
    })),
    meta: {
      total,
      page: filters.page,
      limit: filters.limit,
      hasMore: offset + items.length < total,
    },
  };
}
