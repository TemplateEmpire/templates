/**
 * Activity service — entity-scoped, user-meaningful event timelines.
 *
 * Phase 3.7 abstraction. Distinct from `audit_log` (system-wide compliance
 * trail). `activities` powers per-entity feeds — "what happened on this
 * deal/project/task" rendered for human eyes. Downstream templates compose
 * against this primitive and supply their own renderer per `type`.
 *
 * Recording semantics:
 * - `recordActivity` is **best-effort** — failures are caught, logged, and
 *   never propagate to the caller's primary operation. A flaky activity
 *   write must not break the user-visible action that triggered it.
 * - Successful inserts publish to the entity bus channel
 *   `activity:<entityType>:<entityId>`. When an acting user exists they also
 *   publish to `activity:user:<userId>:<entityType>:<entityId>` for safer
 *   authenticated non-admin shared-entity streams.
 *
 * Pagination:
 * - Cursor-based, no offset. Cursor is `{createdAt, id}` to remain stable
 *   when two activities land in the same millisecond. The composite index
 *   `(entity_type, entity_id, created_at, id)` is the hot query path.
 *
 * Access-control semantics:
 * - The bus channel name embeds entityType+entityId so channels do not overlap.
 * - `getActivityTimeline` applies the route-provided viewer context: admins
 *   can read all rows; non-admins are scoped to rows where
 *   `activities.userId = viewerUserId` unless the route has already enforced
 *   a domain ownership policy and passes `trustedEntityAccess`.
 */
import { v4 as uuidv4 } from 'uuid';
import { and, eq, lt, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { activities, users } from '@/lib/db/schema';
import { eventBus } from '@/lib/events/bus';
import { logger } from '@/lib/logger';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

export interface RecordActivityInput {
  /** Acting user. `null` for system-generated events (cron jobs, webhooks). */
  userId?: string | null;
  /** Entity taxonomy ('project', 'task', 'deal', 'contact', ...). */
  entityType: string;
  /** Stable identifier for the entity (consumer-supplied — typically a UUID). */
  entityId: string;
  /** Activity verb ('created', 'status_changed', 'comment_added', ...). */
  type: string;
  /** Optional pre-rendered title. If omitted, the consumer's renderer composes one. */
  title?: string;
  /** Optional structured payload (old/new values, mentions, attachment refs, ...). */
  payload?: Record<string, unknown>;
}

export interface ActivityRecord {
  id: string;
  userId: string | null;
  /** Joined display name from `users.name`. Null when userId is null OR user was deleted. */
  userName?: string | null;
  entityType: string;
  entityId: string;
  type: string;
  title: string | null;
  payload: Record<string, unknown> | null;
  /** ISO 8601 timestamp. */
  createdAt: string;
}

/** SSE channel name for live timeline subscriptions. */
export function activityChannel(entityType: string, entityId: string): string {
  return `activity:${entityType}:${entityId}`;
}

/** Per-user SSE channel used by authenticated routes for shared entities. */
export function activityUserChannel(
  userId: string,
  entityType: string,
  entityId: string,
): string {
  return `activity:user:${userId}:${entityType}:${entityId}`;
}

/**
 * Record an activity. Best-effort: on failure, logs and returns `null`-shape
 * but never throws. The caller's primary operation completes regardless.
 */
export async function recordActivity(
  input: RecordActivityInput,
): Promise<{ id: string } | null> {
  const id = uuidv4();
  const createdAt = new Date().toISOString();

  try {
    await db.insert(activities).values({
      id,
      userId: input.userId ?? null,
      entityType: input.entityType,
      entityId: input.entityId,
      type: input.type,
      title: input.title ?? null,
      payload: input.payload ?? null,
      createdAt,
    });
  } catch (err) {
    logger.error(
      { err, entityType: input.entityType, entityId: input.entityId, type: input.type },
      'Failed to record activity',
    );
    return null;
  }

  // Publish to the bus AFTER a successful insert so live consumers never see
  // an event that won't show up in a subsequent timeline fetch.
  try {
    const event: ActivityRecord = {
      id,
      userId: input.userId ?? null,
      userName: null,
      entityType: input.entityType,
      entityId: input.entityId,
      type: input.type,
      title: input.title ?? null,
      payload: input.payload ?? null,
      createdAt,
    };
    eventBus.publish(activityChannel(input.entityType, input.entityId), event);
    if (input.userId) {
      eventBus.publish(
        activityUserChannel(input.userId, input.entityType, input.entityId),
        event,
      );
    }
  } catch (err) {
    // Bus errors are themselves caught inside the bus, but defend against
    // the rare case where serialise / publish blows up before the bus catches.
    logger.warn({ err }, 'Activity bus publish failed (non-fatal)');
  }

  return { id };
}

interface TimelinePage {
  items: ActivityRecord[];
  hasMore: boolean;
}

interface GetTimelineOpts {
  entityType: string;
  entityId: string;
  viewerUserId?: string;
  viewerRole?: string;
  /** Route has already verified this viewer can see the shared entity. */
  trustedEntityAccess?: boolean;
  /** Page size. Default 50, capped at 200. */
  limit?: number;
  /** Cursor — ISO timestamp; rows strictly older are returned. */
  before?: string;
}

/**
 * Read the activity timeline for an entity, newest first. Joins `users.name`
 * for renderer display. Pagination uses `(createdAt, id)` cursor for stable
 * ordering when timestamps collide.
 */
export async function getActivityTimeline(
  opts: GetTimelineOpts,
): Promise<TimelinePage> {
  const limit = clampLimit(opts.limit);
  const conditions = [
    eq(activities.entityType, opts.entityType),
    eq(activities.entityId, opts.entityId),
  ];
  if (opts.before) {
    conditions.push(lt(activities.createdAt, opts.before));
  }
  const hasViewerContext = opts.viewerRole !== undefined || opts.viewerUserId !== undefined;
  if (hasViewerContext && opts.viewerRole !== 'admin' && !opts.trustedEntityAccess) {
    if (!opts.viewerUserId) {
      logger.warn(
        { entityType: opts.entityType, entityId: opts.entityId },
        'Activity timeline denied: non-admin viewer context missing user id',
      );
      return { items: [], hasMore: false };
    }
    conditions.push(eq(activities.userId, opts.viewerUserId));
  }

  const rows = await db
    .select({
      id: activities.id,
      userId: activities.userId,
      userName: users.name,
      entityType: activities.entityType,
      entityId: activities.entityId,
      type: activities.type,
      title: activities.title,
      payload: activities.payload,
      createdAt: activities.createdAt,
    })
    .from(activities)
    .leftJoin(users, eq(activities.userId, users.id))
    .where(and(...conditions))
    .orderBy(sql`${activities.createdAt} DESC`, sql`${activities.id} DESC`)
    .limit(limit + 1);

  return shapePage(rows, limit);
}


interface GetUserScopedTimelineOpts {
  userId: string;
  entityType: string;
  entityId: string;
  limit?: number;
  before?: string;
}

/**
 * Read an entity timeline scoped to rows created by one actor. Use this for
 * authenticated shared-entity routes when no broader ownership policy exists.
 * Admin callers that need all rows should call getActivityTimeline with
 * viewerRole: 'admin' instead of this intentionally user-scoped helper.
 */
export async function getUserScopedActivityTimeline(
  opts: GetUserScopedTimelineOpts,
): Promise<TimelinePage> {
  return getActivityTimeline({
    entityType: opts.entityType,
    entityId: opts.entityId,
    viewerUserId: opts.userId,
    viewerRole: 'user',
    limit: opts.limit,
    before: opts.before,
  });
}
interface GetUserFeedOpts {
  userId: string;
  limit?: number;
  before?: string;
}

/**
 * Read an actor's own activity feed across all entities (e.g. "your recent
 * activity" widget). Same cursor semantics as `getActivityTimeline`.
 */
export async function getUserActivityFeed(
  opts: GetUserFeedOpts,
): Promise<TimelinePage> {
  const limit = clampLimit(opts.limit);
  const conditions = [eq(activities.userId, opts.userId)];
  if (opts.before) {
    conditions.push(lt(activities.createdAt, opts.before));
  }

  const rows = await db
    .select({
      id: activities.id,
      userId: activities.userId,
      userName: users.name,
      entityType: activities.entityType,
      entityId: activities.entityId,
      type: activities.type,
      title: activities.title,
      payload: activities.payload,
      createdAt: activities.createdAt,
    })
    .from(activities)
    .leftJoin(users, eq(activities.userId, users.id))
    .where(and(...conditions))
    .orderBy(sql`${activities.createdAt} DESC`, sql`${activities.id} DESC`)
    .limit(limit + 1);

  return shapePage(rows, limit);
}

// ─── helpers ────────────────────────────────────────────

function clampLimit(raw: number | undefined): number {
  if (!raw || raw <= 0) return DEFAULT_LIMIT;
  if (raw > MAX_LIMIT) return MAX_LIMIT;
  return Math.floor(raw);
}

interface RawRow {
  id: string;
  userId: string | null;
  userName: string | null;
  entityType: string;
  entityId: string;
  type: string;
  title: string | null;
  payload: unknown;
  createdAt: string;
}

function shapePage(rows: RawRow[], limit: number): TimelinePage {
  const hasMore = rows.length > limit;
  const items = (hasMore ? rows.slice(0, limit) : rows).map(toRecord);
  return { items, hasMore };
}

function toRecord(row: RawRow): ActivityRecord {
  return {
    id: row.id,
    userId: row.userId,
    userName: row.userName,
    entityType: row.entityType,
    entityId: row.entityId,
    type: row.type,
    title: row.title,
    payload: isPayload(row.payload) ? row.payload : null,
    createdAt: row.createdAt,
  };
}

function isPayload(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
