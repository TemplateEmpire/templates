import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { forceLogoutUser } from '@/services/admin-users.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/admin/users/[id]/force-logout — revoke all sessions for the user.
 * Permission: security:force-logout
 */
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:users:force-logout');
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(request, 'security:force-logout');
    const { id } = await context.params;

    const result = await forceLogoutUser(id, actorUserId);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
