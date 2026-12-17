import { NextRequest } from 'next/server';
import { getSession } from '@/lib/auth/get-session';
import { listUserPosts } from '@/services/post.service';
import { handleApiError, jsonResponse, validateCursor, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * User post history. Optional auth (same shape as /api/users/[id]/profile):
 *   - Anonymous / signed-in non-follower: public posts only.
 *   - Follower: public + followers-only posts.
 *   - Owner: all posts (including any followers-only).
 * Returns 404 when the author's profile is private and the viewer is
 * neither the owner nor a follower.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:posts');
    if (limited) return limited;

    const { id: authorId } = await context.params;
    validateUUID(authorId, 'user id');

    const session = await getSession(request);
    const url = new URL(request.url);
    const limit = parseLimit(url.searchParams.get('limit'));
    const cursor = validateCursor(url.searchParams.get('cursor'));

    const page = await listUserPosts(authorId, session?.userId ?? null, { limit, cursor });
    return jsonResponse(page);
  } catch (error) {
    return handleApiError(error, request);
  }
}

function parseLimit(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : undefined;
}
