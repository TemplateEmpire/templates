import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { listHomeFeed } from '@/services/post.service';
import { handleApiError, jsonResponse, validateCursor } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * Home feed: posts from the viewer and the users they follow.
 * Requires auth (the concept of "home" doesn't apply to anonymous viewers —
 * they should hit /api/feed/explore instead).
 */
export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'feed:home');
    if (limited) return limited;

    const session = await requireSession(request);
    const url = new URL(request.url);
    const limit = parseLimit(url.searchParams.get('limit'));
    const cursor = validateCursor(url.searchParams.get('cursor'));

    const page = await listHomeFeed(session.userId, { limit, cursor });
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
