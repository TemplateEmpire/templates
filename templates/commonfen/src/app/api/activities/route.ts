/**
 * POST /api/activities - record an activity from the client side.
 *
 * Security: the userId is always the authenticated session user. Any `userId`
 * field in the request body is ignored, so clients cannot impersonate other
 * actors. System-generated activities (cron, webhooks) call `recordActivity`
 * directly with their own `userId: null` semantics.
 *
 * Base default: non-admin users may record only their own user timeline
 * (`entityType=user`, `entityId=session.userId`). Admins may record
 * operational activity for any entity. Domain templates can add ownership
 * policies before allowing client-side activity writes to shared entities.
 */
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { recordActivity } from '@/services/activity.service';
import { AppError, ForbiddenError } from '@/lib/errors';

const bodySchema = z.object({
  entityType: z.string().regex(/^[a-z][a-z0-9_-]{0,63}$/),
  entityId: z.string().uuid(),
  type: z.string().min(1).max(64),
  title: z.string().max(500).optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'activity-record');
    if (limited) return limited;
    const session = await requireSession(request);

    const json = (await request.json().catch(() => null)) as unknown;
    if (json === null) {
      throw new AppError('VALIDATION_ERROR', 'Invalid JSON body', 400);
    }

    const parsed = bodySchema.parse(json);
    if (
      session.role !== 'admin' &&
      (parsed.entityType !== 'user' || parsed.entityId !== session.userId)
    ) {
      throw new ForbiddenError(
        'Base activity recording only supports the caller\'s own user timeline. Add a template-specific ownership policy for domain entities.',
      );
    }

    const result = await recordActivity({
      userId: session.userId,
      entityType: parsed.entityType,
      entityId: parsed.entityId,
      type: parsed.type,
      title: parsed.title,
      payload: parsed.payload,
    });

    if (!result) {
      // Best-effort recording failed at the persistence layer.
      throw new AppError('ACTIVITY_RECORD_FAILED', 'Activity could not be recorded', 500);
    }

    return jsonResponse({ id: result.id }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
