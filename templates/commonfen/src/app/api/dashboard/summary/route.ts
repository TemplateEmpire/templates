import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { db } from '@/lib/db';
import {
  apiKeys,
  auditLog,
  posts,
  follows,
  notifications,
} from '@/lib/db/schema';
import { eq, and, isNull, sql, count } from 'drizzle-orm';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * GET /api/dashboard/summary
 * User-scoped dashboard data for Social / Community Social. Community signals only —
 * posts, followers, following, unread notifications. Billing is SaaS Starter-only
 * per spec, so no plan / subscription fields here.
 */
export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'dashboard:summary');
    if (limited) return limited;

    const session = await requireSession(request);
    const userId = session.userId;

    const [
      [keyResult],
      [postResult],
      [followerResult],
      [followingResult],
      [unreadResult],
      activity,
    ] = await Promise.all([
      db
        .select({ count: count() })
        .from(apiKeys)
        .where(and(eq(apiKeys.userId, userId), isNull(apiKeys.revokedAt)))
        .limit(1),
      db
        .select({ count: count() })
        .from(posts)
        .where(and(eq(posts.authorId, userId), isNull(posts.deletedAt)))
        .limit(1),
      db
        .select({ count: count() })
        .from(follows)
        .where(eq(follows.followeeId, userId))
        .limit(1),
      db
        .select({ count: count() })
        .from(follows)
        .where(eq(follows.followerId, userId))
        .limit(1),
      db
        .select({ count: count() })
        .from(notifications)
        .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)))
        .limit(1),
      db
        .select({
          id: auditLog.id,
          action: auditLog.action,
          entityType: auditLog.entityType,
          createdAt: auditLog.createdAt,
        })
        .from(auditLog)
        .where(eq(auditLog.userId, userId))
        .orderBy(sql`${auditLog.createdAt} DESC`)
        .limit(10),
    ]);

    return jsonResponse({
      apiKeyCount: keyResult?.count ?? 0,
      postCount: postResult?.count ?? 0,
      followerCount: followerResult?.count ?? 0,
      followingCount: followingResult?.count ?? 0,
      unreadNotificationCount: unreadResult?.count ?? 0,
      recentActivity: activity,
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
