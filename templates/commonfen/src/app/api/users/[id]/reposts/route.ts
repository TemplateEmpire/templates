import { NextRequest } from 'next/server';
import { getSession } from '@/lib/auth/get-session';
import { listUserReposts } from '@/services/repost.service';
import { handleApiError, jsonResponse, validateCursor, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * GET /api/users/[id]/reposts — posts that the user has reposted, newest first.
 * Optional auth: anonymous viewers see only publicly visible original posts.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:reposts');
    if (limited) return limited;

    const { id: userId } = await context.params;
    validateUUID(userId, 'user id');

    const session = await getSession(request);
    const url = new URL(request.url);
    const limit = parseLimit(url.searchParams.get('limit'));
    const cursor = validateCursor(url.searchParams.get('cursor'));

    const page = await listUserReposts(userId, session?.userId ?? null, { limit, cursor });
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
