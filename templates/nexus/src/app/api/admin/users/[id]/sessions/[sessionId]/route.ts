import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { revokeOneSession } from '@/services/admin-users.service';

interface RouteContext {
  params: Promise<{ id: string; sessionId: string }>;
}

/**
 * DELETE /api/admin/users/[id]/sessions/[sessionId] — revoke a single session.
 * Permission: security:force-logout
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:users:revoke-session');
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(request, 'security:force-logout');
    const { id, sessionId } = await context.params;

    const result = await revokeOneSession(id, sessionId, actorUserId);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
