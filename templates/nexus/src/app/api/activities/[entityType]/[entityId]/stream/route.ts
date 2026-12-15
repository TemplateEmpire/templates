/**
 * GET /api/activities/[entityType]/[entityId]/stream - live SSE stream of
 * new activities for a single entity. Subscribes to the bus channel
 * `activity:<entityType>:<entityId>`.
 *
 * Auth: gated on `SITE_CONFIG.events.requireAuth` (default `true`).
 *
 * Base default: admins may subscribe to any channel. Non-admin users may only
 * subscribe to their own user timeline channel (`entityType=user` and
 * `entityId=session.userId`). Domain templates that expose shared project,
 * task, deal, or contact streams should add an explicit ownership policy before
 * allowing broader subscriptions.
 *
 * Edge runtime: SSE requires Node.js - see `lib/events/sse.ts`.
 */
import { NextRequest } from 'next/server';
import { createSSEResponse } from '@/lib/events/sse';
import { SITE_CONFIG } from '@/lib/site-config';
import { hasActivityAccess } from '@/lib/auth/activity-access';
import { activityChannel } from '@/services/activity.service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ entityType: string; entityId: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { entityType, entityId } = await context.params;

  return createSSEResponse({
    channel: activityChannel(entityType, entityId),
    signal: request.signal,
    authorize: async () => {
      const requireAuth: boolean = SITE_CONFIG.events.requireAuth;
      if (!requireAuth) return true;
      return hasActivityAccess(request, entityType, 'read');
    },
  });
}
