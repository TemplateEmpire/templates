import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getUserSummary } from '@/services/dashboard.service';
import { dashboardSummarySchema } from '@/validators/dashboard.schema';

/**
 * GET /api/dashboard/summary
 * Returns user-scoped dashboard data: KPIs, chart, subscription, and activity.
 * Available to all authenticated users (not admin-only).
 */
export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'dashboard:summary');
    if (limited) return limited;

    const session = await requireSession(request);
    const params = dashboardSummarySchema.parse(Object.fromEntries(request.nextUrl.searchParams));

    return jsonResponse(await getUserSummary(session.userId, params.period));
  } catch (error) {
    return handleApiError(error, request);
  }
}
