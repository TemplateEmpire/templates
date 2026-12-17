import { NextRequest } from 'next/server';
import { requireVerifiedSession } from '@/lib/auth/get-session';
import { blockUser, unblockUser } from '@/services/block.service';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';

/**
 * POST   /api/users/[id]/block — block the given user. Idempotent.
 *   Also removes follow relations in both directions.
 * DELETE /api/users/[id]/block — unblock. Idempotent.
 */

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:block');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: targetId } = await context.params;
    validateUUID(targetId, 'user id');

    await blockUser(session.userId, targetId);

    await logAction({
      userId: session.userId,
      action: 'user.block',
      details: { targetId },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse({ blocked: true });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:unblock');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: targetId } = await context.params;
    validateUUID(targetId, 'user id');

    await unblockUser(session.userId, targetId);

    await logAction({
      userId: session.userId,
      action: 'user.unblock',
      details: { targetId },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse({ blocked: false });
  } catch (error) {
    return handleApiError(error, request);
  }
}
