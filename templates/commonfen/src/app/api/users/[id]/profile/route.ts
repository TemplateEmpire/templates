import { NextRequest } from 'next/server';
import { getSession } from '@/lib/auth/get-session';
import { getPublicProfile } from '@/services/user.service';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { validateUUID } from '@/lib/api-utils';

/**
 * Public profile endpoint — what another user sees when visiting a profile.
 *
 * Social / Community Social: respects user.profileVisibility. Private profiles return 404
 * (not 403) when the viewer is not the owner, to prevent user-existence
 * enumeration.
 *
 * Auth is OPTIONAL: anonymous viewers can see public profiles but not private
 * ones. Signed-in owners can always see their own profile (including when
 * private).
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:public-profile');
    if (limited) return limited;

    const { id } = await context.params;
    validateUUID(id, 'user id');

    // Session is optional — use getSession (nullable) not requireSession.
    const session = await getSession(request);
    const viewerId = session?.userId ?? null;

    const profile = await getPublicProfile(id, viewerId);
    return jsonResponse(profile);
  } catch (error) {
    return handleApiError(error, request);
  }
}
