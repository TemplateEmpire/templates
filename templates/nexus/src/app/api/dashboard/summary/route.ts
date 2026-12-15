import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { db } from '@/lib/db';
import { apiKeys, auditLog, users } from '@/lib/db/schema';
import { and, count, eq, isNull, sql } from 'drizzle-orm';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * GET /api/dashboard/summary
 * Returns user-scoped admin summary data.
 */
export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'dashboard:summary');
    if (limited) return limited;

    const session = await requireSession(request);
    const userId = session.userId;

    const [keyResult] = await db
      .select({ count: count() })
      .from(apiKeys)
      .where(and(eq(apiKeys.userId, userId), isNull(apiKeys.revokedAt)))
      .limit(1);

    const [userCount] = await db
      .select({ count: count() })
      .from(users)
      .where(isNull(users.deletedAt))
      .limit(1);

    const activity = await db
      .select({
        id: auditLog.id,
        action: auditLog.action,
        entityType: auditLog.entityType,
        createdAt: auditLog.createdAt,
      })
      .from(auditLog)
      .where(eq(auditLog.userId, userId))
      .orderBy(sql`${auditLog.createdAt} DESC`)
      .limit(10);

    return jsonResponse({
      workspace: { role: session.role, activeUsers: userCount?.count ?? 0 },
      apiKeyCount: keyResult?.count ?? 0,
      recentActivity: activity,
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
