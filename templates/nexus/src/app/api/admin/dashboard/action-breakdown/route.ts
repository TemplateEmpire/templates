/**
 * GET /api/admin/dashboard/action-breakdown?days=7 — Phase 4 B6.
 *
 * Returns the top-N most common audit actions over the requested window
 * with the long tail collapsed into an `'other'` bucket. The dashboard
 * pie/bar widget consumes this directly.
 *
 * `days` clamped to [1, 90]; `topN` clamped to [1, 20] (default 8).
 * Permission: `audit:read`.
 */
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getActionBreakdown } from '@/services/admin-dashboard.service';

const querySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).default(7),
  topN: z.coerce.number().int().min(1).max(20).default(8),
});

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:dashboard:action-breakdown',
    );
    if (limited) return limited;

    await requirePermission(request, 'audit:read');

    const params = querySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    const result = await getActionBreakdown(params.days, params.topN);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
