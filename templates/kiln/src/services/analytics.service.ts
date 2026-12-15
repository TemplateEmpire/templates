import { db } from '@/lib/db';
import { analyticsEvents } from '@/lib/db/schema';
import { sql, count, eq, gte, and } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import type { AnalyticsTrackInput } from '@/validators/analytics.schema';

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

interface DateRange {
  startDate: string;
  endDate: string;
}

interface AnalyticsScope {
  userId?: string;
}

export async function recordAnalyticsEvent(
  input: AnalyticsTrackInput,
  scope?: AnalyticsScope,
): Promise<void> {
  await db.insert(analyticsEvents).values({
    id: uuidv4(),
    userId: scope?.userId ?? null,
    eventType: input.eventType,
    pagePath: input.pagePath,
    referrer: input.referrer ?? null,
    source: input.source ?? null,
    sessionId: input.sessionId,
    durationMs: input.durationMs ?? null,
    createdAt: new Date().toISOString(),
  });
}

function getDateRange(period: string, start?: string, end?: string): DateRange {
  if (period === 'custom' && start && end) {
    return { startDate: start, endDate: end };
  }
  const days = periodToDays(period);
  return { startDate: daysAgoIso(days), endDate: new Date().toISOString() };
}

function getPreviousRange(range: DateRange): DateRange {
  const startTime = new Date(range.startDate).getTime();
  const endTime = new Date(range.endDate).getTime();
  const durationMs = Math.max(endTime - startTime, 24 * 60 * 60 * 1000);
  return {
    startDate: new Date(startTime - durationMs).toISOString(),
    endDate: range.startDate,
  };
}

function rangeFilter(range: DateRange, scope?: AnalyticsScope, endInclusive = true) {
  const filters = [
    gte(analyticsEvents.createdAt, range.startDate),
    endInclusive
      ? sql`${analyticsEvents.createdAt} <= ${range.endDate}`
      : sql`${analyticsEvents.createdAt} < ${range.endDate}`,
  ];
  if (scope?.userId) filters.push(eq(analyticsEvents.userId, scope.userId));
  return and(...filters);
}

function pageViewRangeFilter(range: DateRange, scope?: AnalyticsScope, endInclusive = true) {
  return and(eq(analyticsEvents.eventType, 'page_view'), rangeFilter(range, scope, endInclusive));
}

function visitorColumnForScope() {
  return analyticsEvents.sessionId;
}

export async function getOverview(
  period: string,
  start?: string,
  end?: string,
  scope?: AnalyticsScope,
): Promise<{
  pageViews: number;
  uniqueVisitors: number;
  sessions: number;
  bounceRate: number;
  avgSessionDuration: number;
  previousPeriod: {
    pageViews: number;
    uniqueVisitors: number;
    sessions: number;
    bounceRate: number;
  };
}> {
  const range = getDateRange(period, start, end);
  const previousRange = getPreviousRange(range);

  const pageViewFilter = pageViewRangeFilter(range, scope);
  const prevPageViewFilter = pageViewRangeFilter(previousRange, scope, false);
  const visitorColumn = visitorColumnForScope();

  // Page views
  const [pageViews] = await db
    .select({ count: count() })
    .from(analyticsEvents)
    .where(pageViewFilter)
    .limit(1);

  const [prevPageViews] = await db
    .select({ count: count() })
    .from(analyticsEvents)
    .where(prevPageViewFilter)
    .limit(1);

  // Count visitor/session ids for both global and user-scoped views. Anonymous
  // public traffic has no userId, so using userId would under-count visitors.
  const [uniqueVisitors] = await db
    .select({ count: sql<number>`COUNT(DISTINCT ${visitorColumn})` })
    .from(analyticsEvents)
    .where(pageViewFilter)
    .limit(1);

  const [prevUniqueVisitors] = await db
    .select({ count: sql<number>`COUNT(DISTINCT ${visitorColumn})` })
    .from(analyticsEvents)
    .where(prevPageViewFilter)
    .limit(1);

  // Sessions (distinct sessionId)
  const [sessions] = await db
    .select({ count: sql<number>`COUNT(DISTINCT ${analyticsEvents.sessionId})` })
    .from(analyticsEvents)
    .where(pageViewFilter)
    .limit(1);

  const [prevSessions] = await db
    .select({ count: sql<number>`COUNT(DISTINCT ${analyticsEvents.sessionId})` })
    .from(analyticsEvents)
    .where(prevPageViewFilter)
    .limit(1);

  // Avg session duration
  const [avgDuration] = await db
    .select({ avg: sql<number>`COALESCE(AVG(${analyticsEvents.durationMs}), 0)` })
    .from(analyticsEvents)
    .where(pageViewFilter)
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
        .where(pageViewFilter)
        .groupBy(analyticsEvents.sessionId)
        .having(sql`count(*) = 1`)
        .as('single_sessions'),
    )
    .limit(1);

  const totalSessions = sessions?.count ?? 1;
  const bounceRate =
    totalSessions > 0 ? ((singlePageSessions?.count ?? 0) / totalSessions) * 100 : 0;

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

export async function getSources(
  period: string,
  start?: string,
  end?: string,
  scope?: AnalyticsScope,
): Promise<{
  sources: { name: string; visits: number; percentage: number }[];
}> {
  const { startDate, endDate } = getDateRange(period, start, end);
  const range = { startDate, endDate };

  const rows = await db
    .select({
      source: analyticsEvents.source,
      visits: count(),
    })
    .from(analyticsEvents)
    .where(pageViewRangeFilter(range, scope))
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
  start?: string,
  end?: string,
  scope?: AnalyticsScope,
): Promise<{
  pages: {
    path: string | null;
    views: number;
    uniqueVisitors: number;
    avgTimeSeconds: number;
  }[];
  meta: { total: number; page: number; limit: number; hasMore: boolean };
}> {
  const { startDate, endDate } = getDateRange(period, start, end);
  const offset = (page - 1) * limit;

  const dateFilter = pageViewRangeFilter({ startDate, endDate }, scope);
  const visitorColumn = visitorColumnForScope();

  // Sort column mapping
  const sortColumn =
    sort === 'visitors'
      ? sql`COUNT(DISTINCT ${visitorColumn})`
      : sort === 'avgTime'
        ? sql`AVG(${analyticsEvents.durationMs})`
        : sql`COUNT(*)`;

  const orderDir = order === 'asc' ? sql`ASC` : sql`DESC`;

  const rows = await db
    .select({
      path: analyticsEvents.pagePath,
      views: count(),
      uniqueVisitors: sql<number>`COUNT(DISTINCT ${visitorColumn})`,
      avgTimeMs: sql<number>`COALESCE(AVG(${analyticsEvents.durationMs}), 0)`,
    })
    .from(analyticsEvents)
    .where(dateFilter)
    .groupBy(analyticsEvents.pagePath)
    .orderBy(sql`${sortColumn} ${orderDir}, ${analyticsEvents.pagePath} ASC`)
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

export async function exportCsv(
  period: string,
  limit: number,
  start?: string,
  end?: string,
  scope?: AnalyticsScope,
): Promise<string> {
  const { startDate, endDate } = getDateRange(period, start, end);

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
    .where(rangeFilter({ startDate, endDate }, scope))
    .orderBy(sql`${analyticsEvents.createdAt} DESC`)
    .limit(limit);

  const header = 'date,event_type,page_path,source,referrer,duration_ms,session_id';
  const csvRows = rows.map((r) =>
    [r.date, r.eventType, r.pagePath, r.source, r.referrer, r.durationMs, r.sessionId]
      .map(escapeCsvField)
      .join(','),
  );

  return [header, ...csvRows].join('\n');
}
