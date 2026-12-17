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
import { NextRequest, NextResponse } from 'next/server';
import { createSSEResponse } from '@/lib/events/sse';
import { SITE_CONFIG } from '@/lib/site-config';
import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { activityChannel, activityUserChannel } from '@/services/activity.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ entityType: string; entityId: string }>;
}

const ENTITY_TYPE_RE = /^[a-z][a-z0-9_-]{0,63}$/;
const UUID_RE = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export async function GET(request: NextRequest, context: RouteContext) {
  const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'activity:stream');
  if (limited) return limited;

  const { entityType, entityId } = await context.params;
  if (!ENTITY_TYPE_RE.test(entityType) || !UUID_RE.test(entityId)) {
    return NextResponse.json(
      { error: { code: 'BAD_REQUEST', message: 'Invalid activity stream target' } },
      { status: 400 },
    );
  }

  const requireAuth: boolean = SITE_CONFIG.events.requireAuth;
  const session = requireAuth ? await getBrowserStreamSession(request) : null;
  const channel = session && session.role !== 'admin'
    ? activityUserChannel(session.userId, entityType, entityId)
    : activityChannel(entityType, entityId);

  return createSSEResponse({
    channel,
    signal: request.signal,
    authorize: () => !requireAuth || session !== null,
  });
}
