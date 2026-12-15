import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { triggerPasswordResetForUser } from '@/services/admin-users.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/admin/users/[id]/reset-password — trigger a password-reset email.
 * Permission: users:write
 */
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.passwordReset, 'admin:users:reset-password');
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(request, 'users:write');
    const { id } = await context.params;

    const result = await triggerPasswordResetForUser(id, actorUserId);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
