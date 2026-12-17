import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { analyticsOverviewSchema } from '@/validators/analytics.schema';
import { getOverview } from '@/services/analytics.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'analytics:overview');
    if (limited) return limited;
    await requireAdmin(request);
    const params = analyticsOverviewSchema.parse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    return jsonResponse(await getOverview(params.period, params.start, params.end));
  } catch (error) {
    return handleApiError(error, request);
  }
}
