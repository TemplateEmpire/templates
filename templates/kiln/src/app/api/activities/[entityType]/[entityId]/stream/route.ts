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
import { z } from 'zod';
import { createSSEResponse } from '@/lib/events/sse';
import { SITE_CONFIG } from '@/lib/site-config';
import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { handleApiError } from '@/lib/api-utils';
import { ForbiddenError, UnauthorizedError } from '@/lib/errors';
import { activityChannel } from '@/services/activity.service';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ entityType: string; entityId: string }>;
}

const paramsSchema = z.object({
  entityType: z.string().min(1).max(64).regex(/^[a-z0-9._-]+$/i),
  entityId: z.string().min(1).max(200),
});

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'activity:stream');
    if (limited) return limited;

    const { entityType, entityId } = paramsSchema.parse(await context.params);
    const requireAuth: boolean = SITE_CONFIG.events.requireAuth;

    if (requireAuth) {
      const session = await getBrowserStreamSession(request);
      if (!session) {
        throw new UnauthorizedError('Authentication required');
      }
      if (session.role !== 'admin' && (entityType !== 'user' || entityId !== session.userId)) {
        throw new ForbiddenError('Permission denied');
      }
    }

    return createSSEResponse({
      channel: activityChannel(entityType, entityId),
      signal: request.signal,
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
