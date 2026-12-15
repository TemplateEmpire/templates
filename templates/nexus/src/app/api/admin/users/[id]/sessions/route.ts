import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getActiveSessions } from '@/services/admin-users.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/users/[id]/sessions — list active sessions for the user.
 * Permission: security:read
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:users:sessions');
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(request, 'security:read');
    const { id } = await context.params;

    const items = await getActiveSessions(id, actorUserId);
    return jsonResponse({ items });
  } catch (error) {
    return handleApiError(error, request);
  }
}
