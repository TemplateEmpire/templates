import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { bookmarkPost, unbookmarkPost } from '@/services/bookmark.service';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'post:bookmark');
    if (limited) return limited;

    const session = await requireSession(request);
    const { id: postId } = await context.params;
    validateUUID(postId, 'post id');

    const result = await bookmarkPost(session.userId, postId);

    await logAction({
      userId: session.userId,
      action: 'post.bookmark',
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
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'post:unbookmark');
    if (limited) return limited;

    const session = await requireSession(request);
    const { id: postId } = await context.params;
    validateUUID(postId, 'post id');

    const result = await unbookmarkPost(session.userId, postId);

    if (result.unbookmarked) {
      await logAction({
        userId: session.userId,
        action: 'post.unbookmark',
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
