import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { analyticsSourcesSchema } from '@/validators/analytics.schema';
import { getSources } from '@/services/analytics.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'analytics:sources');
    if (limited) return limited;
    const session = await requireSession(request);
    const params = analyticsSourcesSchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    return jsonResponse(
      await getSources(
        params.period,
        params.start,
        params.end,
        session.role === 'admin' ? undefined : { userId: session.userId },
      ),
    );
  } catch (error) {
    return handleApiError(error, request);
  }
}
