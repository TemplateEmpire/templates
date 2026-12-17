import { NextRequest, NextResponse } from 'next/server';
import { requireVerifiedSession } from '@/lib/auth/get-session';
import { follow, unfollow } from '@/services/follow.service';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';

/**
 * Social / Community social graph — follow / unfollow a user.
 *
 * Both verbs are idempotent:
 *   - POST: creates the follow edge if absent, returns { followed: true } regardless.
 *   - DELETE: removes the edge if present, reports whether a row was actually removed.
 *
 * Self-follow is rejected (422) at the service layer.
 */

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:follow');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: targetId } = await context.params;
    validateUUID(targetId, 'user id');

    const result = await follow(session.userId, targetId);

    await logAction({
      userId: session.userId,
      action: 'user.follow',
      details: { targetId },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:unfollow');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: targetId } = await context.params;
    validateUUID(targetId, 'user id');

    const result = await unfollow(session.userId, targetId);

    if (result.unfollowed) {
      await logAction({
        userId: session.userId,
        action: 'user.unfollow',
        details: { targetId },
        ipAddress: getClientIp(request),
        userAgent: request.headers.get('user-agent'),
      });
    }

    return new NextResponse(JSON.stringify({ data: result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
