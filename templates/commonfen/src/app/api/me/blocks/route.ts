import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { listBlocks } from '@/services/block.service';
import { handleApiError, jsonResponse, validateCursor } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

/** GET /api/me/blocks — list users the viewer has blocked, newest first. */
export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'me:blocks');
    if (limited) return limited;

    const session = await requireSession(request);
    const url = new URL(request.url);
    const limit = parseLimit(url.searchParams.get('limit'));
    const cursor = validateCursor(url.searchParams.get('cursor'));

    const page = await listBlocks(session.userId, { limit, cursor });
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
