import { NextRequest } from 'next/server';
import { getSession, requireVerifiedSession } from '@/lib/auth/get-session';
import { createComment, listCommentsForPost } from '@/services/comment.service';
import { createCommentSchema } from '@/validators/comment.schema';
import { handleApiError, jsonResponse, validateCursor, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'comment:list');
    if (limited) return limited;

    const { id: postId } = await context.params;
    validateUUID(postId, 'post id');

    const session = await getSession(request);
    const url = new URL(request.url);
    const limit = parseLimit(url.searchParams.get('limit'));
    const cursor = validateCursor(url.searchParams.get('cursor'));

    const page = await listCommentsForPost(postId, session?.userId ?? null, { limit, cursor });
    return jsonResponse(page);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'comment:create');
    if (limited) return limited;

    const session = await requireVerifiedSession(request);
    const { id: postId } = await context.params;
    validateUUID(postId, 'post id');

    const body = await request.json();
    const input = createCommentSchema.parse(body);
    const comment = await createComment(session.userId, postId, input);

    await logAction({
      userId: session.userId,
      action: 'comment.create',
      details: { commentId: comment.id, postId, parentId: comment.parentId },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse(comment, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}

function parseLimit(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : undefined;
}
