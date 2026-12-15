/**
 * GET /api/admin/dashboard/activity-trend?days=30 — Phase 4 B6.
 *
 * Returns one bucket per UTC day in the requested window. Each bucket
 * carries event counts split by category (user / data / auth / ops /
 * other) so the dashboard line-chart can render a stacked or multi-line
 * series without a second round-trip.
 *
 * `days` is clamped server-side to [1, 90].
 * Permission: `audit:read`.
 */
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getActivityTrend } from '@/services/admin-dashboard.service';

const querySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).default(30),
});

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:dashboard:activity-trend',
    );
    if (limited) return limited;

    await requirePermission(request, 'audit:read');

    const params = querySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    const result = await getActivityTrend(params.days);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
