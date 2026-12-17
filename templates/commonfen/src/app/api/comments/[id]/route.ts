import { NextRequest, NextResponse } from 'next/server';
import { requireVerifiedSession } from '@/lib/auth/get-session';
import { deleteComment, updateComment } from '@/services/comment.service';
import { updateCommentSchema } from '@/validators/comment.schema';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'comment:update');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: commentId } = await context.params;
    validateUUID(commentId, 'comment id');

    const body = await request.json();
    const input = updateCommentSchema.parse(body);
    const comment = await updateComment(session.userId, commentId, input);

    await logAction({
      userId: session.userId,
      action: 'comment.update',
      details: { commentId },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse(comment);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'comment:delete');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: commentId } = await context.params;
    validateUUID(commentId, 'comment id');

    await deleteComment(session.userId, commentId);

    await logAction({
      userId: session.userId,
      action: 'comment.delete',
      details: { commentId },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error, request);
  }
}
