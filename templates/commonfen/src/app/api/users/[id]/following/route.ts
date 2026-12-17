import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { listFollowing } from '@/services/follow.service';
import { getPublicProfile } from '@/services/user.service';
import { handleApiError, jsonResponse, validateCursor, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * Following list for a target user. Requires auth.
 * Same visibility rules as /followers — private profiles are owner + follower only.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:following');
    if (limited) return limited;

    const session = await requireSession(request);
    const { id: targetId } = await context.params;
    validateUUID(targetId, 'user id');

    await getPublicProfile(targetId, session.userId);

    const url = new URL(request.url);
    const limit = parseLimit(url.searchParams.get('limit'));
    const cursor = validateCursor(url.searchParams.get('cursor'));

    const page = await listFollowing(targetId, { limit, cursor });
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
