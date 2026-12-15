import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { inviteUserSchema } from '@/validators/admin-users.schema';
import { inviteUser } from '@/services/admin-users.service';

/**
 * POST /api/admin/users/invite — admin invites a user.
 * Permission: users:invite
 */
export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:users:invite');
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(request, 'users:invite');

    const body = await request.json();
    const input = inviteUserSchema.parse(body);

    const result = await inviteUser({
      email: input.email,
      name: input.name,
      roleSlug: input.roleSlug,
      invitedByUserId: actorUserId,
    });

    return jsonResponse({ userId: result.userId }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
