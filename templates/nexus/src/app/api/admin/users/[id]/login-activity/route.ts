import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getLoginActivity } from '@/services/admin-users.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/users/[id]/login-activity?limit=30 — return the user's
 * login / login_failed / logout audit-log entries, newest first.
 *
 * Permission: audit:read
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:users:login-activity');
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(request, 'audit:read');
    const { id } = await context.params;

    const limitParam = new URL(request.url).searchParams.get('limit');
    const parsedLimit = limitParam ? Number.parseInt(limitParam, 10) : 30;
    const limit = Number.isFinite(parsedLimit) ? parsedLimit : 30;

    const items = await getLoginActivity(id, limit, actorUserId);
    return jsonResponse({ items });
  } catch (error) {
    return handleApiError(error, request);
  }
}
