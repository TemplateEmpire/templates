import { db } from '@/lib/db';
import {
  analyticsEvents,
  apiKeys,
  auditLog,
  invoices,
  plans,
  subscriptions,
  users,
} from '@/lib/db/schema';
import { sql, count, eq, gte, and, isNull } from 'drizzle-orm';
import { SITE_CONFIG } from '@/lib/site-config';
import { AppError } from '@/lib/errors';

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

interface ChartData {
  labels: string[];
  datasets: { label: string; data: number[] }[];
}

function trendPercent(current: number, previous: number): number {
  return previous > 0 ? ((current - previous) / previous) * 100 : 0;
}

function trendDirection(trend: number): 'up' | 'down' | 'flat' {
  return trend > 0 ? 'up' : trend < 0 ? 'down' : 'flat';
}

function metric(
  name: string,
  label: string,
  value: number,
  formattedValue: string,
  trend: number,
  period: string,
): Metric {
  const roundedTrend = Math.round(trend * 10) / 10;
  return {
    name,
    label,
    value,
    formattedValue,
    trend: roundedTrend,
    trendDirection: trendDirection(roundedTrend),
    period,
  };
}

export async function getMetrics(period: string): Promise<{ metrics: Metric[] }> {
  const days = periodToDays(period);
  const currentStart = daysAgoIso(days);
  const previousStart = daysAgoIso(days * 2);

  const commerceMetrics: Metric[] = [];
  const subscriptionCommerce =
    SITE_CONFIG.commerce.enabled && SITE_CONFIG.commerce.mode === 'subscription';

  if (subscriptionCommerce) {
    // Total revenue (current vs previous period)
    const [currentRevenue] = await db
      .select({ total: sql<number>`COALESCE(SUM(${invoices.amountCents}), 0)` })
      .from(invoices)
      .where(and(eq(invoices.status, 'paid'), gte(invoices.createdAt, currentStart)))
      .limit(1);

    const [previousRevenue] = await db
      .select({ total: sql<number>`COALESCE(SUM(${invoices.amountCents}), 0)` })
      .from(invoices)
      .where(
        and(
          eq(invoices.status, 'paid'),
          gte(invoices.createdAt, previousStart),
          sql`${invoices.createdAt} < ${currentStart}`,
        ),
      )
      .limit(1);

    const revCurrent = currentRevenue?.total ?? 0;
    const revPrevious = previousRevenue?.total ?? 0;
    const revTrend = trendPercent(revCurrent, revPrevious);

    commerceMetrics.push(
      metric(
        'totalRevenue',
        'Total Revenue',
        revCurrent,
        `$${(revCurrent / 100).toFixed(2)}`,
        revTrend,
        period,
      ),
    );

    // Active subscribers only applies to subscription-led products.
    const [activeSubs] = await db
      .select({ count: count() })
      .from(subscriptions)
      .where(eq(subscriptions.status, 'active'))
      .limit(1);

    commerceMetrics.push(
      metric(
        'activeSubscriptions',
        'Active Subscriptions',
        activeSubs?.count ?? 0,
        String(activeSubs?.count ?? 0),
        0,
        period,
      ),
    );
  }

  // Page views
  const [currentViews] = await db
    .select({ count: count() })
    .from(analyticsEvents)
    .where(
      and(eq(analyticsEvents.eventType, 'page_view'), gte(analyticsEvents.createdAt, currentStart)),
    )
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
  const viewsTrend = trendPercent(viewsCurrent, viewsPrevious);

  // Total users
  const [totalUsers] = await db
    .select({ count: count() })
    .from(users)
    .where(isNull(users.deletedAt))
    .limit(1);

  return {
    metrics: [
      ...commerceMetrics,
      metric(
        'pageViews',
        'Page Views',
        viewsCurrent,
        viewsCurrent.toLocaleString(),
        viewsTrend,
        period,
      ),
      metric(
        'totalUsers',
        'Total Users',
        totalUsers?.count ?? 0,
        String(totalUsers?.count ?? 0),
        0,
        period,
      ),
    ],
  };
}

export async function getChartData(period: string): Promise<ChartData> {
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

export async function getUserSummary(userId: string, period: string): Promise<{
  plan: { name: string; slug: string };
  subscription: {
    status: string;
    currentPeriodEnd: string | null;
    cancelledAt: string | null;
  } | null;
  apiKeyCount: number;
  metrics: Metric[];
  chart: {
    labels: string[];
    datasets: { label: string; data: number[] }[];
  };
  recentActivity: {
    id: string;
    action: string;
    description: string;
    entityType: string | null;
    createdAt: string;
  }[];
}> {
  const days = periodToDays(period);
  const currentStart = daysAgoIso(days);
  const previousStart = daysAgoIso(days * 2);

  const [subWithPlan] = await db
    .select({
      status: subscriptions.status,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      cancelledAt: subscriptions.cancelledAt,
      planName: plans.name,
      planSlug: plans.slug,
    })
    .from(subscriptions)
    .innerJoin(plans, eq(subscriptions.planId, plans.id))
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  const [keyResult] = await db
    .select({ count: count() })
    .from(apiKeys)
    .where(and(eq(apiKeys.userId, userId), isNull(apiKeys.revokedAt)))
    .limit(1);

  const [currentViews] = await db
    .select({ count: count() })
    .from(analyticsEvents)
    .where(
      and(
        eq(analyticsEvents.userId, userId),
        eq(analyticsEvents.eventType, 'page_view'),
        gte(analyticsEvents.createdAt, currentStart),
      ),
    )
    .limit(1);

  const [previousViews] = await db
    .select({ count: count() })
    .from(analyticsEvents)
    .where(
      and(
        eq(analyticsEvents.userId, userId),
        eq(analyticsEvents.eventType, 'page_view'),
        gte(analyticsEvents.createdAt, previousStart),
        sql`${analyticsEvents.createdAt} < ${currentStart}`,
      ),
    )
    .limit(1);

  const [currentActivity] = await db
    .select({ count: count() })
    .from(auditLog)
    .where(and(eq(auditLog.userId, userId), gte(auditLog.createdAt, currentStart)))
    .limit(1);

  const [previousActivity] = await db
    .select({ count: count() })
    .from(auditLog)
    .where(
      and(
        eq(auditLog.userId, userId),
        gte(auditLog.createdAt, previousStart),
        sql`${auditLog.createdAt} < ${currentStart}`,
      ),
    )
    .limit(1);

  const chartRows = await db
    .select({
      date: sql<string>`DATE(${analyticsEvents.createdAt})`,
      count: count(),
    })
    .from(analyticsEvents)
    .where(
      and(
        eq(analyticsEvents.userId, userId),
        eq(analyticsEvents.eventType, 'page_view'),
        gte(analyticsEvents.createdAt, currentStart),
      ),
    )
    .groupBy(sql`DATE(${analyticsEvents.createdAt})`)
    .orderBy(sql`DATE(${analyticsEvents.createdAt})`);

  const activity = await db
    .select({
      id: auditLog.id,
      action: auditLog.action,
      entityType: auditLog.entityType,
      createdAt: auditLog.createdAt,
    })
    .from(auditLog)
    .where(eq(auditLog.userId, userId))
    .orderBy(sql`${auditLog.createdAt} DESC, ${auditLog.id} DESC`)
    .limit(10);

  const pageViews = currentViews?.count ?? 0;
  const previousPageViews = previousViews?.count ?? 0;
  const activityCount = currentActivity?.count ?? 0;
  const previousActivityCount = previousActivity?.count ?? 0;
  const apiKeyCount = keyResult?.count ?? 0;

  return {
    plan: subWithPlan
      ? { name: subWithPlan.planName, slug: subWithPlan.planSlug }
      : { name: 'Free', slug: 'free' },
    subscription: subWithPlan
      ? {
          status: subWithPlan.status,
          currentPeriodEnd: subWithPlan.currentPeriodEnd,
          cancelledAt: subWithPlan.cancelledAt,
        }
      : null,
    apiKeyCount,
    metrics: [
      metric(
        'pageViews',
        'Page Views',
        pageViews,
        pageViews.toLocaleString(),
        trendPercent(pageViews, previousPageViews),
        period,
      ),
      metric('apiKeys', 'API Keys', apiKeyCount, apiKeyCount.toLocaleString(), 0, period),
      metric(
        'recentActivity',
        'Recent Activity',
        activityCount,
        activityCount.toLocaleString(),
        trendPercent(activityCount, previousActivityCount),
        period,
      ),
    ],
    chart: {
      labels: chartRows.map((row) => row.date),
      datasets: [{ label: 'Page Views', data: chartRows.map((row) => row.count) }],
    },
    recentActivity: activity.map((item) => ({
      id: item.id,
      action: item.action,
      description: formatAuditAction(item.action, item.entityType),
      entityType: item.entityType,
      createdAt: item.createdAt,
    })),
  };
}

export async function getActivity(limit: number, cursor?: string): Promise<{
  items: {
    id: string;
    action: string;
    description: string;
    createdAt: string;
  }[];
  meta: { hasMore: boolean; nextCursor: string | undefined };
}> {
  const conditions = [];
  if (cursor) {
    const { createdAt, id } = decodeActivityCursor(cursor);
    conditions.push(
      sql`(${auditLog.createdAt} < ${createdAt} OR (${auditLog.createdAt} = ${createdAt} AND ${auditLog.id} < ${id}))`,
    );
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

function decodeActivityCursor(cursor: string): { createdAt: string; id: string } {
  const separatorIdx = cursor.indexOf('|');
  if (separatorIdx <= 0 || separatorIdx === cursor.length - 1) {
    throw new AppError('VALIDATION_ERROR', 'Invalid activity cursor', 400);
  }

  const createdAt = cursor.slice(0, separatorIdx);
  const id = cursor.slice(separatorIdx + 1);
  const parsedDate = new Date(createdAt);
  if (Number.isNaN(parsedDate.getTime()) || !id.trim()) {
    throw new AppError('VALIDATION_ERROR', 'Invalid activity cursor', 400);
  }

  return { createdAt, id };
}

function formatAuditAction(action: string, entityType: string | null): string {
  const descriptions: Record<string, string> = {
    'user.login': 'User logged in',
    'user.login_failed': 'Login failed',
    'user.logout': 'User logged out',
    'user.register': 'User registered',
    'user.email.change': 'Email changed',
    'user.email_verify': 'Email verified',
    'user.update_profile': 'Profile updated',
    'user.email_verified': 'Email verified',
    'user.change_password': 'Password changed',
    'user.profile.update': 'Profile updated',
    'user.password.change': 'Password changed',
    'user.password.reset': 'Password reset',
    'user.avatar.upload': 'Avatar uploaded',
    'account.deletion_requested': 'Account deletion requested',
    'account.deletion_completed': 'Account deletion completed',
    'data_export.requested': 'Data export requested',
    'data_export.delivered': 'Data export delivered',
    'consent.updated': 'Consent preferences updated',
    'oauth.link': 'OAuth account linked',
    'oauth.link.blocked': 'OAuth link blocked',
    'oauth.unlink': 'OAuth account unlinked',
    'subscription.created': 'Subscription created',
    'subscription.updated': 'Subscription updated',
    'subscription.cancelled': 'Subscription cancelled',
    'api_key.created': 'API key created',
    'api_key.revoked': 'API key revoked',
    'webhook.created': 'Webhook registered',
    'webhook.updated': 'Webhook updated',
    'webhook.deleted': 'Webhook deleted',
    'notification.preferences_updated': 'Notification preferences updated',
    'upload.created': 'Upload created',
    'upload.deleted': 'Upload deleted',
    'activity.recorded': 'Activity recorded',
  };
  return descriptions[action] ?? `${action} on ${entityType ?? 'system'}`;
}
