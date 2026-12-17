import { db } from '@/lib/db';
import { analyticsEvents, auditLog, posts, users } from '@/lib/db/schema';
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

  // Active posts - community-health signal for this non-billing social template.
  const [currentPosts] = await db
    .select({ count: count() })
    .from(posts)
    .where(and(isNull(posts.deletedAt), gte(posts.createdAt, currentStart)))
    .limit(1);

  const [previousPosts] = await db
    .select({ count: count() })
    .from(posts)
    .where(
      and(
        isNull(posts.deletedAt),
        gte(posts.createdAt, previousStart),
        sql`${posts.createdAt} < ${currentStart}`,
      ),
    )
    .limit(1);

  const postsCurrent = currentPosts?.count ?? 0;
  const postsPrevious = previousPosts?.count ?? 0;
  const postsTrend = postsPrevious > 0 ? ((postsCurrent - postsPrevious) / postsPrevious) * 100 : 0;

  // Page views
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

  // Total users
  const [totalUsers] = await db.select({ count: count() }).from(users).limit(1);

  return {
    metrics: [
      {
        name: 'postsCreated',
        label: 'Posts Created',
        value: postsCurrent,
        formattedValue: postsCurrent.toLocaleString(),
        trend: Math.round(postsTrend * 10) / 10,
        trendDirection: postsTrend > 0 ? 'up' : postsTrend < 0 ? 'down' : 'flat',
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
        label: 'Total Members',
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
    'user.register': 'User registered',
    'user.update_profile': 'Profile updated',
    'user.email_verified': 'Email verified',
    'user.change_password': 'Password changed',
    'subscription.created': 'Subscription created',
    'subscription.updated': 'Subscription updated',
    'api_key.created': 'API key created',
    'api_key.revoked': 'API key revoked',
    'webhook.created': 'Webhook registered',
    'webhook.updated': 'Webhook updated',
    'webhook.deleted': 'Webhook deleted',
    'notification.preferences_updated': 'Notification preferences updated',
  };
  return descriptions[action] ?? `${action} on ${entityType ?? 'system'}`;
}
