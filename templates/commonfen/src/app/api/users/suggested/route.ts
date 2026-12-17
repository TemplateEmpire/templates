import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { listSuggestedUsers } from '@/services/search.service';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * GET /api/users/suggested?limit=
 * Returns users the viewer might know — friends-of-friends minus self and
 * existing follows. No pagination (intended for a fixed-size UI card).
 */
export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:suggested');
    if (limited) return limited;

    const session = await requireSession(request);
    const url = new URL(request.url);
    const limit = parseLimit(url.searchParams.get('limit'));

    const suggestions = await listSuggestedUsers(session.userId, limit);
    return jsonResponse({ users: suggestions });
  } catch (error) {
    return handleApiError(error, request);
  }
}

function parseLimit(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : undefined;
}
