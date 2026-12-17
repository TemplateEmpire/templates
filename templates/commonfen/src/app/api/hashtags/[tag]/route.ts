import { NextRequest } from 'next/server';
import { getSession } from '@/lib/auth/get-session';
import { listPostsByHashtag } from '@/services/hashtag.service';
import { enrichPostRows } from '@/services/post.service';
import { handleApiError, jsonResponse, validateCursor } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { ValidationError } from '@/lib/errors';

// Tag path-parameter rules (align with extractor):
//   - 1–64 chars, alphanumeric / underscore / hyphen
//   - must start with a letter, digit, or underscore
const TAG_RE = /^[A-Za-z0-9_][\w-]{0,63}$/;

/**
 * GET /api/hashtags/[tag]
 * Lists posts tagged with `tag`. Same visibility matrix as the Explore feed +
 * a follower carve-out when signed in. Returns enriched PostSummary[] (same
 * shape as /api/feed/home and /api/feed/explore) so the UI can render with
 * the shared PostCard component.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ tag: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'hashtag:list');
    if (limited) return limited;

    const { tag } = await context.params;
    if (!TAG_RE.test(tag)) {
      throw new ValidationError([{ field: 'tag', message: 'Invalid hashtag' }]);
    }

    const session = await getSession(request);
    const viewerId = session?.userId ?? null;
    const url = new URL(request.url);
    const limit = parseLimit(url.searchParams.get('limit'));
    const cursor = validateCursor(url.searchParams.get('cursor'));

    const page = await listPostsByHashtag(tag, viewerId, { limit, cursor });
    const enriched = await enrichPostRows(page.posts, viewerId);

    return jsonResponse({ posts: enriched, nextCursor: page.nextCursor });
  } catch (error) {
    return handleApiError(error, request);
  }
}

function parseLimit(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : undefined;
}
