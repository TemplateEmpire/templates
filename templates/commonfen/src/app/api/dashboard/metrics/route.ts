import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { dashboardMetricsSchema } from '@/validators/dashboard.schema';
import { getMetrics } from '@/services/dashboard.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'dashboard:metrics');
    if (limited) return limited;
    await requireAdmin(request);
    const params = dashboardMetricsSchema.parse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    return jsonResponse(await getMetrics(params.period));
  } catch (error) {
    return handleApiError(error, request);
  }
}
