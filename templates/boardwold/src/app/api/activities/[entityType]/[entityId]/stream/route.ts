/**
 * GET /api/activities/[entityType]/[entityId]/stream - live SSE stream of
 * new activities for a single entity. Subscribes to an entity channel for
 * unauthenticated/demo mode and a per-user channel for authenticated viewers.
 *
 * Auth: gated on `SITE_CONFIG.events.requireAuth` (default `true`).
 *
 * Base default: authenticated non-admin viewers subscribe only to their own
 * per-user channel for shared entities, so guessed IDs do not expose other
 * actors' activity events. Domain templates can add explicit ownership
 * policies before broadening this default.
 *
 * Edge runtime: SSE requires Node.js - see `lib/events/sse.ts`.
 */
import { NextRequest } from 'next/server';
import { createSSEResponse } from '@/lib/events/sse';
import { SITE_CONFIG } from '@/lib/site-config';
import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { handleApiError } from '@/lib/api-utils';
import { activityChannel, activityUserChannel } from '@/services/activity.service';
import { assertBoardwoldActivityAccess } from '@/services/boardwold.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ entityType: string; entityId: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'activity:stream');
    if (limited) return limited;

    const { entityType, entityId } = await context.params;
    const requireAuth: boolean = SITE_CONFIG.events.requireAuth;
    const session = requireAuth ? await getBrowserStreamSession(request) : null;
    const trustedEntityAccess = session
      ? await assertBoardwoldActivityAccess(session.userId, session.role, entityType, entityId)
      : false;
    const channel = session && session.role !== 'admin' && !trustedEntityAccess
      ? activityUserChannel(session.userId, entityType, entityId)
      : activityChannel(entityType, entityId);

    return createSSEResponse({
      channel,
      signal: request.signal,
      authorize: () => !requireAuth || session !== null,
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
