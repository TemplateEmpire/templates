import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { searchUsers } from '@/services/search.service';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { ValidationError } from '@/lib/errors';

/**
 * GET /api/users/search?q=<term>&limit=&cursor=
 *
 * Authenticated user search by name. Cursor format is "<name>|<id>" — values
 * are opaque to the client and must be echoed back verbatim.
 */
export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'user:search');
    if (limited) return limited;

    const session = await requireSession(request);
    const url = new URL(request.url);
    const q = url.searchParams.get('q') ?? '';
    if (q.length > 100) {
      throw new ValidationError([{ field: 'q', message: 'Query too long (max 100 chars)' }]);
    }

    const limit = parseLimit(url.searchParams.get('limit'));
    const cursor = url.searchParams.get('cursor');

    const page = await searchUsers(session.userId, q, { limit, cursor });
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
