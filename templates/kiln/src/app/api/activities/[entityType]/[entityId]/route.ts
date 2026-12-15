/**
 * GET /api/activities/[entityType]/[entityId] - entity-scoped timeline.
 *
 * Auth: requires session.
 *
 * Base default: admins can read any activity timeline. Non-admin reads are
 * additionally scoped in the service to rows written by the current user, so
 * guessed entity IDs do not expose another user's activity rows.
 *
 * Template extension point: domain templates that expose shared entity
 * timelines (project/task/deal/contact/etc.) should add an explicit ownership
 * policy before broadening this default to return other actors' rows for the
 * same entity.
 */
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { isValidActivityCursor } from '@/lib/activity-cursor';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { getActivityTimeline } from '@/services/activity.service';

interface RouteContext {
  params: Promise<{ entityType: string; entityId: string }>;
}

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).optional(),
  before: z.string().min(1).max(600).refine(isValidActivityCursor, 'Invalid cursor').optional(),
});

const paramsSchema = z.object({
  entityType: z.string().min(1).max(64).regex(/^[a-z0-9._-]+$/i),
  entityId: z.string().min(1).max(200),
});

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'activity-timeline');
    if (limited) return limited;
    const session = await requireSession(request);

    const { entityType, entityId } = paramsSchema.parse(await context.params);
    const { limit, before } = querySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams),
    );

    const result = await getActivityTimeline({
      entityType,
      entityId,
      viewerUserId: session.userId,
      viewerRole: session.role,
      limit,
      before,
    });

    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
