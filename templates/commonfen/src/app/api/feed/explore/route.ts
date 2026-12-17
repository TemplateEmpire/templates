import { NextRequest } from 'next/server';
import { getSession } from '@/lib/auth/get-session';
import { listExploreFeed } from '@/services/post.service';
import { handleApiError, jsonResponse, validateCursor } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * Explore feed: public posts by users with public profiles.
 * Optional auth — anonymous viewers see the same content; signed-in viewers
 * get isLikedByViewer populated against their own like history.
 */
export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'feed:explore');
    if (limited) return limited;

    const session = await getSession(request);
    const url = new URL(request.url);
    const limit = parseLimit(url.searchParams.get('limit'));
    const cursor = validateCursor(url.searchParams.get('cursor'));

    const page = await listExploreFeed(session?.userId ?? null, { limit, cursor });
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
