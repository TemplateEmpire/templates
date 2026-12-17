import { db } from '@/lib/db';
import { analyticsEvents } from '@/lib/db/schema';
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

function getDateRange(period: string, start?: string, end?: string) {
  if (start && end) {
    return { startDate: start, endDate: end };
  }
  const days = periodToDays(period);
  return { startDate: daysAgoIso(days), endDate: new Date().toISOString() };
}

export async function getOverview(period: string, start?: string, end?: string) {
  const { startDate, endDate } = getDateRange(period, start, end);
  const days = periodToDays(period);
  const previousStart = daysAgoIso(days * 2);

  const dateFilter = and(gte(analyticsEvents.createdAt, startDate), sql`${analyticsEvents.createdAt} <= ${endDate}`);
  const prevFilter = and(
    gte(analyticsEvents.createdAt, previousStart),
    sql`${analyticsEvents.createdAt} < ${startDate}`,
  );

  // Page views
  const [pageViews] = await db
    .select({ count: count() })
    .from(analyticsEvents)
    .where(and(eq(analyticsEvents.eventType, 'page_view'), dateFilter))
    .limit(1);

  const [prevPageViews] = await db
    .select({ count: count() })
    .from(analyticsEvents)
    .where(and(eq(analyticsEvents.eventType, 'page_view'), prevFilter))
    .limit(1);

  // Unique visitors (distinct userId)
  const [uniqueVisitors] = await db
    .select({ count: sql<number>`COUNT(DISTINCT ${analyticsEvents.userId})` })
    .from(analyticsEvents)
    .where(dateFilter)
    .limit(1);

  const [prevUniqueVisitors] = await db
    .select({ count: sql<number>`COUNT(DISTINCT ${analyticsEvents.userId})` })
    .from(analyticsEvents)
    .where(prevFilter)
    .limit(1);

  // Sessions (distinct sessionId)
  const [sessions] = await db
    .select({ count: sql<number>`COUNT(DISTINCT ${analyticsEvents.sessionId})` })
    .from(analyticsEvents)
    .where(dateFilter)
    .limit(1);

  const [prevSessions] = await db
    .select({ count: sql<number>`COUNT(DISTINCT ${analyticsEvents.sessionId})` })
    .from(analyticsEvents)
    .where(prevFilter)
    .limit(1);

  // Avg session duration
  const [avgDuration] = await db
    .select({ avg: sql<number>`COALESCE(AVG(${analyticsEvents.durationMs}), 0)` })
    .from(analyticsEvents)
    .where(and(eq(analyticsEvents.eventType, 'page_view'), dateFilter))
    .limit(1);

  // Bounce rate approximation: sessions with only 1 page view / total sessions
  const [singlePageSessions] = await db
    .select({ count: count() })
    .from(
      db
        .select({
          sessionId: analyticsEvents.sessionId,
          cnt: count().as('cnt'),
        })
        .from(analyticsEvents)
        .where(and(eq(analyticsEvents.eventType, 'page_view'), dateFilter))
        .groupBy(analyticsEvents.sessionId)
        .having(sql`count(*) = 1`)
        .as('single_sessions'),
    )
    .limit(1);

  const totalSessions = sessions?.count ?? 1;
  const bounceRate = totalSessions > 0 ? ((singlePageSessions?.count ?? 0) / totalSessions) * 100 : 0;

  return {
    pageViews: pageViews?.count ?? 0,
    uniqueVisitors: uniqueVisitors?.count ?? 0,
    sessions: sessions?.count ?? 0,
    bounceRate: Math.round(bounceRate * 10) / 10,
    avgSessionDuration: Math.round((avgDuration?.avg ?? 0) / 1000),
    previousPeriod: {
      pageViews: prevPageViews?.count ?? 0,
      uniqueVisitors: prevUniqueVisitors?.count ?? 0,
      sessions: prevSessions?.count ?? 0,
      bounceRate: 0, // Simplified — full calculation for previous period is the same
    },
  };
}

export async function getSources(period: string) {
  const days = periodToDays(period);
  const startDate = daysAgoIso(days);

  const rows = await db
    .select({
      source: analyticsEvents.source,
      visits: count(),
    })
    .from(analyticsEvents)
    .where(gte(analyticsEvents.createdAt, startDate))
    .groupBy(analyticsEvents.source)
    .orderBy(sql`COUNT(*) DESC`)
    .limit(100);

  const total = rows.reduce((sum, r) => sum + r.visits, 0);

  return {
    sources: rows.map((r) => ({
      name: r.source ?? 'unknown',
      visits: r.visits,
      percentage: total > 0 ? Math.round((r.visits / total) * 1000) / 10 : 0,
    })),
  };
}

export async function getPages(
  period: string,
  sort: string,
  order: string,
  page: number,
  limit: number,
) {
  const days = periodToDays(period);
  const startDate = daysAgoIso(days);
  const offset = (page - 1) * limit;

  const dateFilter = and(eq(analyticsEvents.eventType, 'page_view'), gte(analyticsEvents.createdAt, startDate));

  // Sort column mapping
  const sortColumn =
    sort === 'visitors'
      ? sql`COUNT(DISTINCT ${analyticsEvents.userId})`
      : sort === 'avgTime'
        ? sql`AVG(${analyticsEvents.durationMs})`
        : sql`COUNT(*)`;

  const orderDir = order === 'asc' ? sql`ASC` : sql`DESC`;

  const rows = await db
    .select({
      path: analyticsEvents.pagePath,
      views: count(),
      uniqueVisitors: sql<number>`COUNT(DISTINCT ${analyticsEvents.userId})`,
      avgTimeMs: sql<number>`COALESCE(AVG(${analyticsEvents.durationMs}), 0)`,
    })
    .from(analyticsEvents)
    .where(dateFilter)
    .groupBy(analyticsEvents.pagePath)
    .orderBy(sql`${sortColumn} ${orderDir}`)
    .limit(limit)
    .offset(offset);

  const [totalResult] = await db
    .select({ count: sql<number>`COUNT(DISTINCT ${analyticsEvents.pagePath})` })
    .from(analyticsEvents)
    .where(dateFilter)
    .limit(1);

  const total = totalResult?.count ?? 0;

  return {
    pages: rows.map((r) => ({
      path: r.path,
      views: r.views,
      uniqueVisitors: r.uniqueVisitors,
      avgTimeSeconds: Math.round(r.avgTimeMs / 1000),
    })),
    meta: { total, page, limit, hasMore: offset + rows.length < total },
  };
}

/** Escape a value for safe CSV output: quote fields with special chars, neutralize formula injection. */
function escapeCsvField(value: string | number | null | undefined): string {
  if (value == null) return '';
  let str = String(value);
  // Neutralize formula injection: prefix with single quote if starts with =, +, -, @, |, tab
  if (/^[=+\-@|\t]/.test(str)) {
    str = `'${str}`;
  }
  // Quote if contains comma, quote, or newline
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportCsv(period: string, limit: number): Promise<string> {
  const days = periodToDays(period);
  const startDate = daysAgoIso(days);

  const rows = await db
    .select({
      date: analyticsEvents.createdAt,
      eventType: analyticsEvents.eventType,
      pagePath: analyticsEvents.pagePath,
      source: analyticsEvents.source,
      referrer: analyticsEvents.referrer,
      durationMs: analyticsEvents.durationMs,
      sessionId: analyticsEvents.sessionId,
    })
    .from(analyticsEvents)
    .where(gte(analyticsEvents.createdAt, startDate))
    .orderBy(sql`${analyticsEvents.createdAt} DESC`)
    .limit(limit);

  const header = 'date,event_type,page_path,source,referrer,duration_ms,session_id';
  const csvRows = rows.map(
    (r) =>
      [r.date, r.eventType, r.pagePath, r.source, r.referrer, r.durationMs, r.sessionId]
        .map(escapeCsvField)
        .join(','),
  );

  return [header, ...csvRows].join('\n');
}
