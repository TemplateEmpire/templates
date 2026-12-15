/**
 * Audit logging service — records user activity for compliance dashboards.
 * logAction() is called from route handlers. queryAuditLogs() powers the audit log viewer.
 */
import { v4 as uuidv4 } from 'uuid';
import {
  eq,
  and,
  sql,
  count,
  gte,
  lte,
  inArray,
  asc,
  desc,
  ilike,
  or,
  type SQL,
} from 'drizzle-orm';
import { db } from '@/lib/db';
import { auditLog, users } from '@/lib/db/schema';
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
  | 'user.login'
  | 'user.login_failed'
  | 'user.logout'
  | 'user.email.change'
  | 'user.profile.update'
  | 'user.password.change'
  | 'user.password.reset'
  | 'user.avatar.upload'
  | 'user.delete'
  | 'user.role_changed'
  // Phase 4 B2 — admin user-management writes.
  | 'user.invited'
  | 'user.invite_accepted'
  | 'user.profile_updated_by_admin'
  | 'user.status_changed'
  | 'user.session_revoked'
  | 'account.deletion_requested'
  | 'account.deletion_completed'
  | 'data_export.requested'
  | 'data_export.delivered'
  | 'consent.updated'
  | 'api_key.created'
  | 'api_key.revoked'
  | 'webhook.created'
  | 'webhook.updated'
  | 'webhook.deleted'
  | 'notification.preferences_updated'
  | 'upload.created'
  | 'upload.deleted'
  // Phase 4 B4 — bulk export / import surface (Template Lite admin).
  // Distinct from the older `data_export.requested` / `data_export.delivered`
  // pair (which are DSAR right-of-access actions logged from the GDPR
  // self-service flow). The dot-namespaced variants below are the bulk
  // admin export (CSV/JSON) and the multi-step CSV import flow. Forensic
  // pairing: a single import flow writes
  //   data.import.validated  (preview computed)
  //   data.imported          (commit succeeded)
  // OR
  //   data.import.cancelled  (admin abandoned before commit)
  | 'data.exported'
  | 'data.imported'
  | 'data.import.validated'
  | 'data.import.cancelled'
  // Phase 3.7 — entity-scoped activity timeline. Recording an activity is
  // user-meaningful, not strictly compliance-grade. The action exists for
  // developer flexibility (e.g. to mirror activity events into audit_log when
  // their compliance regime requires it) but is NOT emitted by the default
  // `recordActivity` path.
  | 'activity.recorded'
  // Phase 4 B5 — admin-grade audit-log viewer surface. Forensic pairing for
  // an export of audit data itself; the `data.exported` action covers
  // exports of *user* data only (so the two are not conflated when an
  // admin is asked "which exports did Alice run?").
  | 'audit.exported'
  // Phase 4 B7 — application settings store write. `details` carries
  // `{ key, from, to, actor }`; secret values are redacted to '***' at
  // log time so the audit trail never leaks credentials.
  | 'setting.updated';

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
  action?: string;
  entityType?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
}

export async function queryAuditLogs(filters: AuditQueryFilters) {
  const conditions = [];

  if (filters.userId) {
    conditions.push(eq(auditLog.userId, filters.userId));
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
    .orderBy(sql`${auditLog.createdAt} DESC`)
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

// ─── Admin-grade query (Phase 4 B5) ──────────────────────────────────
//
// The viewer powers the /audit-log admin page. Differences vs `queryAuditLogs`
// above:
//   - Joins `users` for `userName` / `userEmail` so the table can render
//     "who did this" without a per-row round-trip.
//   - Multi-action filter (the legacy single-action filter is preserved for
//     /api/audit-logs to avoid breaking the user-scoped consumer).
//   - Search across user name/email (ILIKE OR), case-insensitive, escaped.
//   - Configurable sort on `createdAt`, `userName`, `action`.
//   - DataTable-shaped result: `{ items, meta: { total, page, pageSize, hasMore } }`.

const ADMIN_DEFAULT_PAGE_SIZE = 50;
const ADMIN_MAX_PAGE_SIZE = 200;

export interface AdminAuditLogRow {
  id: string;
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export interface AdminAuditQueryFilters {
  /** Single-user filter for entity-history mode. */
  userId?: string;
  /** Multi-action filter. Empty array = no filter. */
  actions?: string[];
  entityType?: string;
  entityId?: string;
  /** ISO 8601 lower bound (inclusive). */
  from?: string;
  /** ISO 8601 upper bound (inclusive). */
  to?: string;
  /** Search applied to `users.name` / `users.email`, ILIKE OR. */
  search?: string;
  page: number;
  pageSize: number;
  sort?: Array<{ column: 'createdAt' | 'userName' | 'action'; direction: 'asc' | 'desc' }>;
}

export interface AdminAuditQueryResult {
  items: AdminAuditLogRow[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    hasMore: boolean;
  };
}

function escapeIlikeLiteral(input: string): string {
  return input.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
}

function buildAdminWhere(filters: AdminAuditQueryFilters): SQL | undefined {
  const conditions: SQL[] = [];
  if (filters.userId) conditions.push(eq(auditLog.userId, filters.userId));
  if (filters.actions && filters.actions.length > 0) {
    conditions.push(inArray(auditLog.action, filters.actions));
  }
  if (filters.entityType) conditions.push(eq(auditLog.entityType, filters.entityType));
  if (filters.entityId) conditions.push(eq(auditLog.entityId, filters.entityId));
  if (filters.from) conditions.push(gte(auditLog.createdAt, filters.from));
  if (filters.to) conditions.push(lte(auditLog.createdAt, filters.to));
  if (filters.search && filters.search.trim().length > 0) {
    const pattern = `%${escapeIlikeLiteral(filters.search.trim())}%`;
    const searchClause = or(ilike(users.name, pattern), ilike(users.email, pattern));
    if (searchClause) conditions.push(searchClause);
  }
  return conditions.length > 0 ? and(...conditions) : undefined;
}

function buildAdminOrderBy(filters: AdminAuditQueryFilters): SQL[] {
  const sort = filters.sort ?? [{ column: 'createdAt', direction: 'desc' as const }];
  const out: SQL[] = [];
  for (const spec of sort) {
    const dir = spec.direction === 'asc' ? asc : desc;
    if (spec.column === 'createdAt') out.push(dir(auditLog.createdAt));
    else if (spec.column === 'userName') out.push(dir(users.name));
    else if (spec.column === 'action') out.push(dir(auditLog.action));
  }
  return out.length > 0 ? out : [desc(auditLog.createdAt)];
}

export async function queryAdminAuditLogs(
  filters: AdminAuditQueryFilters,
): Promise<AdminAuditQueryResult> {
  const pageSize = Math.max(
    1,
    Math.min(filters.pageSize ?? ADMIN_DEFAULT_PAGE_SIZE, ADMIN_MAX_PAGE_SIZE),
  );
  const page = Math.max(1, filters.page ?? 1);
  const offset = (page - 1) * pageSize;

  const where = buildAdminWhere(filters);
  const orderBy = buildAdminOrderBy(filters);

  // Left-join users so a deleted-user audit row still surfaces (with null name).
  const rows = await db
    .select({
      id: auditLog.id,
      userId: auditLog.userId,
      action: auditLog.action,
      entityType: auditLog.entityType,
      entityId: auditLog.entityId,
      details: auditLog.details,
      ipAddress: auditLog.ipAddress,
      userAgent: auditLog.userAgent,
      createdAt: auditLog.createdAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(auditLog)
    .leftJoin(users, eq(auditLog.userId, users.id))
    .where(where)
    .orderBy(...orderBy)
    .limit(pageSize)
    .offset(offset);

  const [countRow] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(auditLog)
    .leftJoin(users, eq(auditLog.userId, users.id))
    .where(where)
    .limit(1);
  const total = countRow?.value ?? 0;

  const items: AdminAuditLogRow[] = rows.map((row) => ({
    id: row.id,
    userId: row.userId ?? null,
    userName: row.userName ?? null,
    userEmail: row.userEmail ?? null,
    action: row.action,
    entityType: row.entityType ?? null,
    entityId: row.entityId ?? null,
    ipAddress: row.ipAddress ?? null,
    userAgent: row.userAgent ?? null,
    details: row.details ? safeJsonParse(row.details, null) : null,
    createdAt: row.createdAt,
  }));

  return {
    items,
    meta: {
      total,
      page,
      pageSize,
      hasMore: page * pageSize < total,
    },
  };
}

export async function getAdminAuditLogEntry(
  id: string,
): Promise<AdminAuditLogRow | null> {
  const [row] = await db
    .select({
      id: auditLog.id,
      userId: auditLog.userId,
      action: auditLog.action,
      entityType: auditLog.entityType,
      entityId: auditLog.entityId,
      details: auditLog.details,
      ipAddress: auditLog.ipAddress,
      userAgent: auditLog.userAgent,
      createdAt: auditLog.createdAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(auditLog)
    .leftJoin(users, eq(auditLog.userId, users.id))
    .where(eq(auditLog.id, id))
    .limit(1);
  if (!row) return null;
  return {
    id: row.id,
    userId: row.userId ?? null,
    userName: row.userName ?? null,
    userEmail: row.userEmail ?? null,
    action: row.action,
    entityType: row.entityType ?? null,
    entityId: row.entityId ?? null,
    ipAddress: row.ipAddress ?? null,
    userAgent: row.userAgent ?? null,
    details: row.details ? safeJsonParse(row.details, null) : null,
    createdAt: row.createdAt,
  };
}

// ─── Distinct actions for filter UI ─────────────────────────────────

export async function listDistinctAuditActions(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ action: auditLog.action })
    .from(auditLog)
    .orderBy(asc(auditLog.action));
  return rows.map((r) => r.action);
}

// ─── Streaming export (Phase 4 B5) ───────────────────────────────────
//
// Same paginated-batch pattern as the user export — bounded memory regardless
// of result size. CSV header + rows OR a JSON streaming array.

const EXPORT_BATCH_SIZE = 500;
const EXPORT_CSV_HEADER = [
  'id',
  'createdAt',
  'userId',
  'userName',
  'userEmail',
  'action',
  'entityType',
  'entityId',
  'ipAddress',
  'userAgent',
  'details',
];

export type AuditExportFormat = 'csv' | 'json';

export interface AuditExportFilters {
  userId?: string;
  actions?: string[];
  entityType?: string;
  entityId?: string;
  from?: string;
  to?: string;
  search?: string;
}

function csvEscape(value: string): string {
  if (value === '') return '';
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function csvSerialiseRow(values: string[]): string {
  return values.map(csvEscape).join(',') + '\r\n';
}

async function fetchExportBatch(
  filters: AuditExportFilters,
  offset: number,
  limit: number,
): Promise<AdminAuditLogRow[]> {
  const where = buildAdminWhere({ ...filters, page: 1, pageSize: limit });
  const rows = await db
    .select({
      id: auditLog.id,
      userId: auditLog.userId,
      action: auditLog.action,
      entityType: auditLog.entityType,
      entityId: auditLog.entityId,
      details: auditLog.details,
      ipAddress: auditLog.ipAddress,
      userAgent: auditLog.userAgent,
      createdAt: auditLog.createdAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(auditLog)
    .leftJoin(users, eq(auditLog.userId, users.id))
    .where(where)
    .orderBy(desc(auditLog.createdAt), asc(auditLog.id))
    .limit(limit)
    .offset(offset);

  return rows.map((row) => ({
    id: row.id,
    userId: row.userId ?? null,
    userName: row.userName ?? null,
    userEmail: row.userEmail ?? null,
    action: row.action,
    entityType: row.entityType ?? null,
    entityId: row.entityId ?? null,
    ipAddress: row.ipAddress ?? null,
    userAgent: row.userAgent ?? null,
    details: row.details ? safeJsonParse(row.details, null) : null,
    createdAt: row.createdAt,
  }));
}

export async function countExportableAuditEntries(
  filters: AuditExportFilters,
): Promise<number> {
  const where = buildAdminWhere({ ...filters, page: 1, pageSize: 1 });
  const [row] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(auditLog)
    .leftJoin(users, eq(auditLog.userId, users.id))
    .where(where)
    .limit(1);
  return row?.value ?? 0;
}

export function buildAuditExportStream(
  format: AuditExportFormat,
  filters: AuditExportFilters,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let offset = 0;
  let firstChunk = true;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      if (format === 'csv') {
        controller.enqueue(encoder.encode(csvSerialiseRow(EXPORT_CSV_HEADER)));
      } else {
        controller.enqueue(encoder.encode('['));
      }
    },
    async pull(controller) {
      try {
        const rows = await fetchExportBatch(filters, offset, EXPORT_BATCH_SIZE);
        if (rows.length === 0) {
          if (format === 'json') controller.enqueue(encoder.encode(']'));
          controller.close();
          return;
        }

        if (format === 'csv') {
          for (const row of rows) {
            controller.enqueue(
              encoder.encode(
                csvSerialiseRow([
                  row.id,
                  row.createdAt,
                  row.userId ?? '',
                  row.userName ?? '',
                  row.userEmail ?? '',
                  row.action,
                  row.entityType ?? '',
                  row.entityId ?? '',
                  row.ipAddress ?? '',
                  row.userAgent ?? '',
                  row.details ? JSON.stringify(row.details) : '',
                ]),
              ),
            );
          }
        } else {
          let chunk = '';
          for (const row of rows) {
            const sep = firstChunk && chunk === '' ? '' : ',';
            chunk +=
              sep +
              JSON.stringify({
                id: row.id,
                createdAt: row.createdAt,
                userId: row.userId,
                userName: row.userName,
                userEmail: row.userEmail,
                action: row.action,
                entityType: row.entityType,
                entityId: row.entityId,
                ipAddress: row.ipAddress,
                userAgent: row.userAgent,
                details: row.details,
              });
          }
          controller.enqueue(encoder.encode(chunk));
        }

        offset += rows.length;
        firstChunk = false;

        if (rows.length < EXPORT_BATCH_SIZE) {
          if (format === 'json') controller.enqueue(encoder.encode(']'));
          controller.close();
        }
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

export async function logAuditExport(opts: {
  actorUserId: string;
  format: AuditExportFormat;
  filters: AuditExportFilters;
  rowCount: number;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<void> {
  await logAction({
    userId: opts.actorUserId,
    action: 'audit.exported',
    entityType: 'audit_log',
    details: {
      format: opts.format,
      rowCount: opts.rowCount,
      filters: opts.filters,
      actor: opts.actorUserId,
    },
    ipAddress: opts.ipAddress ?? null,
    userAgent: opts.userAgent ?? null,
  });
}
