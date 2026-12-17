import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { listFollowers } from '@/services/follow.service';
import { getPublicProfile } from '@/services/user.service';
import { handleApiError, jsonResponse, validateCursor, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * Followers list for a target user. Requires auth.
 *
 * Visibility rule mirrors GET /api/users/[id]/profile:
 *   - Public profile: list is visible to any signed-in viewer.
 *   - Private profile: list is visible ONLY to the owner and confirmed followers.
 *   - Unauthorised non-followers see 404 (via getPublicProfile's enumeration
 *     guard) before the list is ever computed.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:followers');
    if (limited) return limited;

    const session = await requireSession(request);
    const { id: targetId } = await context.params;
    validateUUID(targetId, 'user id');

    // Visibility check — throws NotFoundError for private+non-follower viewers.
    await getPublicProfile(targetId, session.userId);

    const url = new URL(request.url);
    const limit = parseLimit(url.searchParams.get('limit'));
    const cursor = validateCursor(url.searchParams.get('cursor'));

    const page = await listFollowers(targetId, { limit, cursor });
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
