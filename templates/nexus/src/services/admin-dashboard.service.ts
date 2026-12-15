/**
 * Admin command-center dashboard service — Phase 4 B6.
 *
 * Powers the admin command-center widgets at `/dashboard` (admin role).
 * Distinct from the legacy `dashboard.service.ts` which serves the inherited
 * SaaS Starter-style marketing metrics — those endpoints are now consumed only by the
 * non-admin `<UserDashboard>` view (kept untouched).
 *
 * Authorisation contract: queries are read-only, but routes still gate via
 * `requirePermission('audit:read')` (or `'security:read'` for health) at the
 * handler edge. The service does NOT re-check — defence-in-depth lives at
 * the route boundary; the service is callable by any caller that owns the
 * actor identity (e.g. server-side rendering of the admin shell).
 *
 * All queries are bounded — no `SELECT *`, capped row counts, indexed
 * predicates. The trend / breakdown queries operate on `audit_log` and rely
 * on the `audit_log_user_idx` + `audit_log_created_idx` composite indexes.
 */
import { and, count, eq, gte, sql, desc, isNull, gt, lt } from 'drizzle-orm';
import { db } from '@/lib/db';
import { auditLog, sessions, uploads, users } from '@/lib/db/schema';

// ─── Helpers ───────────────────────────────────────────────────────────

function startOfDayUtcIso(daysAgo: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

function nowIso(): string {
  return new Date().toISOString();
}

function classifyAction(action: string): ActionCategory {
  if (action.startsWith('user.')) return 'user';
  if (action.startsWith('account.') || action.startsWith('data_export.') || action.startsWith('data.')) return 'data';
  if (action.startsWith('api_key.') || action.startsWith('audit.')) return 'auth';
  if (action.startsWith('webhook.') || action.startsWith('notification.')) return 'ops';
  return 'other';
}

export type ActionCategory = 'user' | 'data' | 'auth' | 'ops' | 'other';

// ─── 1. SystemMetrics ──────────────────────────────────────────────────

export interface SystemMetric {
  key: 'total_users' | 'active_sessions' | 'audit_events_24h' | 'storage_used';
  label: string;
  value: number;
  /** Human-friendly rendering (e.g. "1,247", "3.2 MB"). */
  formatted: string;
  /** Delta vs the prior comparison window. `null` when not applicable. */
  delta: number | null;
  /** "+12 this week" / "-3 this week". `null` when delta is null. */
  deltaLabel: string | null;
  /** Whether the delta is good news. `total_users` up = good; `audit_events`
   *  up = neutral. UI uses this to colour the arrow. */
  direction: 'up' | 'down' | 'flat' | null;
}

function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}

function formatBytes(n: number): string {
  if (n === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exp = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
  const value = n / Math.pow(1024, exp);
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[exp]}`;
}

export async function getSystemMetrics(): Promise<{ metrics: SystemMetric[] }> {
  const sevenDaysAgo = startOfDayUtcIso(7);
  const fourteenDaysAgo = startOfDayUtcIso(14);
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

  // Total users (excluding soft-deleted) + delta = users created in last 7d
  const [totalUsersRow] = await db
    .select({ value: count() })
    .from(users)
    .where(isNull(users.deletedAt))
    .limit(1);

  const [usersThisWeekRow] = await db
    .select({ value: count() })
    .from(users)
    .where(and(isNull(users.deletedAt), gte(users.createdAt, sevenDaysAgo)))
    .limit(1);

  const [usersPriorWeekRow] = await db
    .select({ value: count() })
    .from(users)
    .where(
      and(
        isNull(users.deletedAt),
        gte(users.createdAt, fourteenDaysAgo),
        lt(users.createdAt, sevenDaysAgo),
      ),
    )
    .limit(1);

  const totalUsers = totalUsersRow?.value ?? 0;
  const usersThisWeek = usersThisWeekRow?.value ?? 0;
  const usersPriorWeek = usersPriorWeekRow?.value ?? 0;
  const usersDelta = usersThisWeek - usersPriorWeek;

  // Active sessions: rows where expiresAt > now()
  const [activeSessionsRow] = await db
    .select({ value: count() })
    .from(sessions)
    .where(gt(sessions.expiresAt, nowIso()))
    .limit(1);
  const activeSessions = activeSessionsRow?.value ?? 0;

  // Audit events in last 24h, with prior-24h comparison
  const [auditTodayRow] = await db
    .select({ value: count() })
    .from(auditLog)
    .where(gte(auditLog.createdAt, dayAgo))
    .limit(1);
  const [auditYesterdayRow] = await db
    .select({ value: count() })
    .from(auditLog)
    .where(and(gte(auditLog.createdAt, twoDaysAgo), lt(auditLog.createdAt, dayAgo)))
    .limit(1);

  const auditToday = auditTodayRow?.value ?? 0;
  const auditYesterday = auditYesterdayRow?.value ?? 0;
  const auditDelta = auditToday - auditYesterday;

  // Storage used: SUM(uploads.size). Single tenant — no userId filter.
  const [storageRow] = await db
    .select({ value: sql<number>`COALESCE(SUM(${uploads.size}), 0)::bigint` })
    .from(uploads)
    .limit(1);
  const storageBytes = Number(storageRow?.value ?? 0);

  const direction = (n: number): 'up' | 'down' | 'flat' => (n > 0 ? 'up' : n < 0 ? 'down' : 'flat');

  return {
    metrics: [
      {
        key: 'total_users',
        label: 'Total users',
        value: totalUsers,
        formatted: formatNumber(totalUsers),
        delta: usersDelta,
        deltaLabel:
          usersDelta === 0
            ? 'no change this week'
            : `${usersDelta > 0 ? '+' : ''}${usersDelta} this week`,
        direction: direction(usersDelta),
      },
      {
        key: 'active_sessions',
        label: 'Active sessions',
        value: activeSessions,
        formatted: formatNumber(activeSessions),
        delta: null,
        deltaLabel: null,
        direction: null,
      },
      {
        key: 'audit_events_24h',
        label: 'Audit events (24h)',
        value: auditToday,
        formatted: formatNumber(auditToday),
        delta: auditDelta,
        deltaLabel:
          auditDelta === 0
            ? 'no change vs prior 24h'
            : `${auditDelta > 0 ? '+' : ''}${auditDelta} vs prior 24h`,
        direction: direction(auditDelta),
      },
      {
        key: 'storage_used',
        label: 'Storage used',
        value: storageBytes,
        formatted: formatBytes(storageBytes),
        delta: null,
        deltaLabel: null,
        direction: null,
      },
    ],
  };
}

// ─── 2. Activity-trend chart (30-day, by category) ─────────────────────

export interface ActivityTrendBucket {
  /** ISO date (YYYY-MM-DD, UTC). */
  date: string;
  byCategory: Record<ActionCategory, number>;
  total: number;
}

export interface ActivityTrendResult {
  buckets: ActivityTrendBucket[];
  /** The categories that actually appeared, ordered by total volume desc.
   *  Lets the renderer hide always-zero categories without a client-side
   *  pass. */
  activeCategories: ActionCategory[];
}

/** Days clamped to [1, 90] to bound the result set. */
export async function getActivityTrend(daysRequested: number): Promise<ActivityTrendResult> {
  const days = Math.max(1, Math.min(90, Math.floor(daysRequested)));
  const fromIso = startOfDayUtcIso(days - 1);

  // Pull all (action, createdAt) rows in the window — bounded by the
  // 90-day cap and the indexed `created_at` column. Bucket in JS so the
  // category mapping stays in code (single source of truth).
  const rows = await db
    .select({ action: auditLog.action, createdAt: auditLog.createdAt })
    .from(auditLog)
    .where(gte(auditLog.createdAt, fromIso));

  // Initialise buckets so every day in the window is present even when
  // it has zero events (the chart needs continuous x-axis).
  const buckets = new Map<string, ActivityTrendBucket>();
  for (let i = days - 1; i >= 0; i--) {
    const date = startOfDayUtcIso(i).slice(0, 10);
    buckets.set(date, {
      date,
      byCategory: { user: 0, data: 0, auth: 0, ops: 0, other: 0 },
      total: 0,
    });
  }

  const categoryTotals: Record<ActionCategory, number> = {
    user: 0,
    data: 0,
    auth: 0,
    ops: 0,
    other: 0,
  };

  for (const row of rows) {
    const date = row.createdAt.slice(0, 10);
    const bucket = buckets.get(date);
    if (!bucket) continue;
    const cat = classifyAction(row.action);
    bucket.byCategory[cat]++;
    bucket.total++;
    categoryTotals[cat]++;
  }

  const activeCategories = (Object.keys(categoryTotals) as ActionCategory[])
    .filter((k) => categoryTotals[k] > 0)
    .sort((a, b) => categoryTotals[b] - categoryTotals[a]);

  return {
    buckets: Array.from(buckets.values()),
    activeCategories,
  };
}

// ─── 3. Action-breakdown chart (top-N + Other) ─────────────────────────

export interface ActionBreakdownRow {
  action: string;
  count: number;
}

export async function getActionBreakdown(
  daysRequested: number,
  topN = 8,
): Promise<{ rows: ActionBreakdownRow[]; total: number }> {
  const days = Math.max(1, Math.min(90, Math.floor(daysRequested)));
  const limit = Math.max(1, Math.min(20, Math.floor(topN)));
  const fromIso = startOfDayUtcIso(days - 1);

  const rows = await db
    .select({
      action: auditLog.action,
      value: count(),
    })
    .from(auditLog)
    .where(gte(auditLog.createdAt, fromIso))
    .groupBy(auditLog.action)
    .orderBy(desc(count()));

  const total = rows.reduce((sum, r) => sum + Number(r.value), 0);
  const top = rows.slice(0, limit).map((r) => ({ action: r.action, count: Number(r.value) }));
  const otherCount = rows.slice(limit).reduce((sum, r) => sum + Number(r.value), 0);
  const out: ActionBreakdownRow[] = otherCount > 0 ? [...top, { action: 'other', count: otherCount }] : top;

  return { rows: out, total };
}

// ─── 4. Recent activity feed ───────────────────────────────────────────
// Thin wrapper over queryAdminAuditLogs would work, but the dashboard feed
// only needs the latest N rows with no filters and a stable shape — keep
// the query local so the route doesn't drag in adminAuditLogQuerySchema.

export interface RecentActivityRow {
  id: string;
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  createdAt: string;
}

export async function getRecentActivity(limitRequested: number): Promise<RecentActivityRow[]> {
  const limit = Math.max(1, Math.min(50, Math.floor(limitRequested)));

  const rows = await db
    .select({
      id: auditLog.id,
      userId: auditLog.userId,
      action: auditLog.action,
      entityType: auditLog.entityType,
      entityId: auditLog.entityId,
      createdAt: auditLog.createdAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(auditLog)
    .leftJoin(users, eq(auditLog.userId, users.id))
    .orderBy(desc(auditLog.createdAt))
    .limit(limit);

  return rows.map((r) => ({
    id: r.id,
    userId: r.userId ?? null,
    userName: r.userName ?? null,
    userEmail: r.userEmail ?? null,
    action: r.action,
    entityType: r.entityType ?? null,
    entityId: r.entityId ?? null,
    createdAt: r.createdAt,
  }));
}
