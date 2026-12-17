import { NextRequest, NextResponse } from 'next/server';
import { requireVerifiedSession } from '@/lib/auth/get-session';
import { likePost, unlikePost } from '@/services/like.service';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';

/**
 * POST   /api/posts/[id]/like — idempotent like. 404 if the post is not
 *   visible to the viewer (same error shape as a missing post).
 * DELETE /api/posts/[id]/like — idempotent unlike. Always returns 200 with
 *   { unliked: boolean } indicating whether a row was actually removed.
 */

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'post:like');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: postId } = await context.params;
    validateUUID(postId, 'post id');

    const result = await likePost(session.userId, postId);

    await logAction({
      userId: session.userId,
      action: 'post.like',
      details: { postId },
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
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'post:unlike');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: postId } = await context.params;
    validateUUID(postId, 'post id');

    const result = await unlikePost(session.userId, postId);

    if (result.unliked) {
      await logAction({
        userId: session.userId,
        action: 'post.unlike',
        details: { postId },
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
