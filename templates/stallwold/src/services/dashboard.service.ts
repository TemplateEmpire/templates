import { db } from '@/lib/db';
import {
  analyticsEvents,
  auditLog,
  marketplaceCommissions,
  marketplaceOrders,
  marketplaceSellers,
  users,
} from '@/lib/db/schema';
import { sql, count, eq, gte, and } from 'drizzle-orm';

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

  const [currentGmv] = await db
    .select({ total: sql<number>`COALESCE(SUM(${marketplaceOrders.totalCents}), 0)` })
    .from(marketplaceOrders)
    .where(and(eq(marketplaceOrders.paymentStatus, 'paid'), gte(marketplaceOrders.createdAt, currentStart)))
    .limit(1);

  const [previousGmv] = await db
    .select({ total: sql<number>`COALESCE(SUM(${marketplaceOrders.totalCents}), 0)` })
    .from(marketplaceOrders)
    .where(
      and(
        eq(marketplaceOrders.paymentStatus, 'paid'),
        gte(marketplaceOrders.createdAt, previousStart),
        sql`${marketplaceOrders.createdAt} < ${currentStart}`,
      ),
    )
    .limit(1);

  const gmvCurrent = currentGmv?.total ?? 0;
  const gmvPrevious = previousGmv?.total ?? 0;
  const gmvTrend = gmvPrevious > 0 ? ((gmvCurrent - gmvPrevious) / gmvPrevious) * 100 : 0;

  const [activeSellers] = await db
    .select({ count: count() })
    .from(marketplaceSellers)
    .where(eq(marketplaceSellers.status, 'active'))
    .limit(1);

  const [pendingPayouts] = await db
    .select({ total: sql<number>`COALESCE(SUM(${marketplaceCommissions.amountCents}), 0)` })
    .from(marketplaceCommissions)
    .where(eq(marketplaceCommissions.status, 'pending'))
    .limit(1);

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
        name: 'grossMarketplaceVolume',
        label: 'Gross Marketplace Volume',
        value: gmvCurrent,
        formattedValue: `$${(gmvCurrent / 100).toFixed(2)}`,
        trend: Math.round(gmvTrend * 10) / 10,
        trendDirection: gmvTrend > 0 ? 'up' : gmvTrend < 0 ? 'down' : 'flat',
        period,
      },
      {
        name: 'activeSellers',
        label: 'Active Sellers',
        value: activeSellers?.count ?? 0,
        formattedValue: String(activeSellers?.count ?? 0),
        trend: 0,
        trendDirection: 'flat',
        period,
      },
      {
        name: 'pendingPayouts',
        label: 'Pending Payouts',
        value: pendingPayouts?.total ?? 0,
        formattedValue: `$${((pendingPayouts?.total ?? 0) / 100).toFixed(2)}`,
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
    'user.register': 'User registered',
    'user.update_profile': 'Profile updated',
    'user.email_verified': 'Email verified',
    'user.change_password': 'Password changed',
    'commerce.connect.account_created': 'Seller payout account created',
    'commerce.connect.account_updated': 'Seller payout account updated',
    'commerce.connect.payment_succeeded': 'Marketplace payment succeeded',
    'commerce.connect.payment_failed': 'Marketplace payment failed',
    'api_key.created': 'API key created',
    'api_key.revoked': 'API key revoked',
    'webhook.created': 'Webhook registered',
    'webhook.updated': 'Webhook updated',
    'webhook.deleted': 'Webhook deleted',
    'notification.preferences_updated': 'Notification preferences updated',
  };
  return descriptions[action] ?? `${action} on ${entityType ?? 'system'}`;
}
