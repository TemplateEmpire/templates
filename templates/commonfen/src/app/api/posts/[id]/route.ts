import { NextRequest, NextResponse } from 'next/server';
import { getSession, requireVerifiedSession } from '@/lib/auth/get-session';
import { deletePost, getPost, updatePost } from '@/services/post.service';
import { updatePostSchema } from '@/validators/post.schema';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';

/**
 * GET is optional-auth — anonymous viewers can see public posts by public
 * authors. Private/followers-only content returns 404 for non-members.
 * PATCH/DELETE require auth and author-ownership (enforced in the service).
 */

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'post:get');
    if (limited) return limited;

    const { id } = await context.params;
    validateUUID(id, 'post id');

    const session = await getSession(request);
    const post = await getPost(id, session?.userId ?? null);
    return jsonResponse(post);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'post:update');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id } = await context.params;
    validateUUID(id, 'post id');

    const body = await request.json();
    const input = updatePostSchema.parse(body);
    const post = await updatePost(session.userId, id, input);

    await logAction({
      userId: session.userId,
      action: 'post.update',
      details: { postId: id, fields: Object.keys(input) },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse(post);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'post:delete');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id } = await context.params;
    validateUUID(id, 'post id');

    await deletePost(session.userId, id);

    await logAction({
      userId: session.userId,
      action: 'post.delete',
      details: { postId: id },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error, request);
  }
}
