/**
 * GET /api/admin/dashboard/recent-activity?limit=10 — Phase 4 B6.
 *
 * Compact, fixed-shape audit-log feed for the dashboard widget. Distinct
 * from `/api/admin/audit-log/list` (which is the full DataTable surface
 * with filters / pagination / search) — this endpoint just returns the
 * latest N rows joined to `users` so the widget can render avatars and
 * names without a second fetch.
 *
 * `limit` clamped to [1, 50] (default 10). Permission: `audit:read`.
 */
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getRecentActivity } from '@/services/admin-dashboard.service';

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:dashboard:recent-activity',
    );
    if (limited) return limited;

    await requirePermission(request, 'audit:read');

    const params = querySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    const items = await getRecentActivity(params.limit);
    return jsonResponse({ items });
  } catch (error) {
    return handleApiError(error, request);
  }
}
