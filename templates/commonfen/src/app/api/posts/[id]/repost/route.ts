import { NextRequest } from 'next/server';
import { requireVerifiedSession } from '@/lib/auth/get-session';
import { repostPost, unrepostPost } from '@/services/repost.service';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';

/**
 * POST   /api/posts/[id]/repost — share the post to the viewer's profile.
 *   Returns 409 if already reposted. Returns 404 if the post is not visible.
 * DELETE /api/posts/[id]/repost — remove the repost. Idempotent.
 */

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'post:repost');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: postId } = await context.params;
    validateUUID(postId, 'post id');

    await repostPost(session.userId, postId);

    await logAction({
      userId: session.userId,
      action: 'post.repost',
      details: { postId },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse({ reposted: true }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'post:unrepost');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: postId } = await context.params;
    validateUUID(postId, 'post id');

    await unrepostPost(session.userId, postId);

    await logAction({
      userId: session.userId,
      action: 'post.unrepost',
      details: { postId },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse({ reposted: false });
  } catch (error) {
    return handleApiError(error, request);
  }
}
