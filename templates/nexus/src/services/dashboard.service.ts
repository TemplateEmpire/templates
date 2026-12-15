import { db } from '@/lib/db';
import { analyticsEvents, auditLog, users } from '@/lib/db/schema';
import { sql, count, eq, gte, and, isNull } from 'drizzle-orm';

function periodToDays(period: string): number {
  const map: Record<string, number> = { '7d': 7, '30d': 30, '90d': 90 };
  return map[period] ?? 30;
}

function daysAgoIso(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

interface Metric {
  name: string;
  label: string;
  value: number;
  formattedValue: string;
  trend: number;
  trendDirection: 'up' | 'down' | 'flat';
  period: string;
}

export async function getMetrics(period: string): Promise<{ metrics: Metric[] }> {
  const days = periodToDays(period);
  const currentStart = daysAgoIso(days);
  const previousStart = daysAgoIso(days * 2);

  const [currentAudit] = await db
    .select({ count: count() })
    .from(auditLog)
    .where(gte(auditLog.createdAt, currentStart))
    .limit(1);

  const [previousAudit] = await db
    .select({ count: count() })
    .from(auditLog)
    .where(and(gte(auditLog.createdAt, previousStart), sql`${auditLog.createdAt} < ${currentStart}`))
    .limit(1);

  const auditCurrent = currentAudit?.count ?? 0;
  const auditPrevious = previousAudit?.count ?? 0;
  const auditTrend = auditPrevious > 0 ? ((auditCurrent - auditPrevious) / auditPrevious) * 100 : 0;

  const [activeUsers] = await db
    .select({ count: count() })
    .from(users)
    .where(and(eq(users.status, 'active'), isNull(users.deletedAt)))
    .limit(1);

  const [currentViews] = await db
    .select({ count: count() })
    .from(analyticsEvents)
    .where(and(eq(analyticsEvents.eventType, 'page_view'), gte(analyticsEvents.createdAt, currentStart)))
    .limit(1);

  const [previousViews] = await db
    .select({ count: count() })
    .from(analyticsEvents)
    .where(
      and(
        eq(analyticsEvents.eventType, 'page_view'),
        gte(analyticsEvents.createdAt, previousStart),
        sql`${analyticsEvents.createdAt} < ${currentStart}`,
      ),
    )
    .limit(1);

  const viewsCurrent = currentViews?.count ?? 0;
  const viewsPrevious = previousViews?.count ?? 0;
  const viewsTrend = viewsPrevious > 0 ? ((viewsCurrent - viewsPrevious) / viewsPrevious) * 100 : 0;

  const [totalUsers] = await db.select({ count: count() }).from(users).where(isNull(users.deletedAt)).limit(1);

  return {
    metrics: [
      {
        name: 'auditEvents',
        label: 'Audit Events',
        value: auditCurrent,
        formattedValue: auditCurrent.toLocaleString(),
        trend: Math.round(auditTrend * 10) / 10,
        trendDirection: auditTrend > 0 ? 'up' : auditTrend < 0 ? 'down' : 'flat',
        period,
      },
      {
        name: 'activeUsers',
        label: 'Active Users',
        value: activeUsers?.count ?? 0,
        formattedValue: String(activeUsers?.count ?? 0),
        trend: 0,
        trendDirection: 'flat',
        period,
      },
      {
        name: 'pageViews',
        label: 'Page Views',
        value: viewsCurrent,
        formattedValue: viewsCurrent.toLocaleString(),
        trend: Math.round(viewsTrend * 10) / 10,
        trendDirection: viewsTrend > 0 ? 'up' : viewsTrend < 0 ? 'down' : 'flat',
        period,
      },
      {
        name: 'totalUsers',
        label: 'Total Users',
        value: totalUsers?.count ?? 0,
        formattedValue: String(totalUsers?.count ?? 0),
        trend: 0,
        trendDirection: 'flat',
        period,
      },
    ],
  };
}

export async function getChartData(period: string) {
  const days = periodToDays(period);
  const start = daysAgoIso(days);

  const rows = await db
    .select({
      date: sql<string>`DATE(${analyticsEvents.createdAt})`,
      count: count(),
    })
    .from(analyticsEvents)
    .where(and(eq(analyticsEvents.eventType, 'page_view'), gte(analyticsEvents.createdAt, start)))
    .groupBy(sql`DATE(${analyticsEvents.createdAt})`)
    .orderBy(sql`DATE(${analyticsEvents.createdAt})`);

  return {
    labels: rows.map((r) => r.date),
    datasets: [{ label: 'Page Views', data: rows.map((r) => r.count) }],
  };
}

export async function getActivity(limit: number, cursor?: string) {
  const conditions = [];
  if (cursor) {
    const separatorIdx = cursor.indexOf('|');
    if (separatorIdx > 0) {
      const cursorDate = cursor.slice(0, separatorIdx);
      const cursorId = cursor.slice(separatorIdx + 1);
      conditions.push(
        sql`(${auditLog.createdAt} < ${cursorDate} OR (${auditLog.createdAt} = ${cursorDate} AND ${auditLog.id} < ${cursorId}))`,
      );
    }
  }

  const items = await db
    .select({
      id: auditLog.id,
      action: auditLog.action,
      entityType: auditLog.entityType,
      entityId: auditLog.entityId,
      details: auditLog.details,
      createdAt: auditLog.createdAt,
    })
    .from(auditLog)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(sql`${auditLog.createdAt} DESC, ${auditLog.id} DESC`)
    .limit(limit + 1);

  const hasMore = items.length > limit;
  if (hasMore) items.pop();

  const lastItem = hasMore && items.length > 0 ? items[items.length - 1]! : null;

  return {
    items: items.map((item) => ({
      id: item.id,
      action: item.action,
      description: formatAuditAction(item.action, item.entityType),
      createdAt: item.createdAt,
    })),
    meta: {
      hasMore,
      nextCursor: lastItem ? `${lastItem.createdAt}|${lastItem.id}` : undefined,
    },
  };
}

function formatAuditAction(action: string, entityType: string | null): string {
  const descriptions: Record<string, string> = {
    'user.login': 'User logged in',
    'user.login_failed': 'Failed login',
    'user.invited': 'User invited',
    'user.invite_accepted': 'Invitation accepted',
    'user.profile_updated_by_admin': 'Profile updated by admin',
    'user.role_changed': 'Role changed',
    'user.status_changed': 'Status changed',
    'user.session_revoked': 'Session revoked',
    'api_key.created': 'API key created',
    'api_key.revoked': 'API key revoked',
    'webhook.created': 'Webhook registered',
    'webhook.updated': 'Webhook updated',
    'webhook.deleted': 'Webhook deleted',
    'notification.preferences_updated': 'Notification preferences updated',
  };
  return descriptions[action] ?? `${action} on ${entityType ?? 'system'}`;
}
