import { NextRequest } from 'next/server';
import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { getConsent } from '@/lib/compliance/consent';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import { recordAnalyticsEvent } from '@/services/analytics.service';
import { analyticsTrackSchema } from '@/validators/analytics.schema';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.analyticsTrack, 'analytics:track');
    if (limited) return limited;

    const consent = getConsent(request);
    if (!consent.analytics) {
      return jsonResponse({ tracked: false, reason: 'consent_denied' }, 202);
    }

    const input = analyticsTrackSchema.parse(await readJsonBody(request));
    const session = await tryGetSession(request);

    await recordAnalyticsEvent(input, session ? { userId: session.userId } : undefined);

    return jsonResponse({ tracked: true }, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}

async function tryGetSession(request: NextRequest) {
  try {
    return await getBrowserStreamSession(request);
  } catch (error) {
    logger.debug({ err: error }, 'analytics: optional session lookup failed');
    return null;
  }
}
