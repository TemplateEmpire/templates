/**
 * GET /api/activities/me — the calling user's own activity feed across all
 * entities. Useful for "your recent activity" widgets.
 */
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { isValidActivityCursor } from '@/lib/activity-cursor';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { getUserActivityFeed } from '@/services/activity.service';

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).optional(),
  before: z.string().min(1).max(600).refine(isValidActivityCursor, 'Invalid cursor').optional(),
});

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'activity-feed');
    if (limited) return limited;
    const session = await requireSession(request);

    const { limit, before } = querySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams),
    );

    const result = await getUserActivityFeed({
      userId: session.userId,
      limit,
      before,
    });

    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
