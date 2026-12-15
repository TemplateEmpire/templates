/**
 * GET /api/admin/dashboard/health — Phase 4 B6.
 *
 * Runs the system health probes
 * in parallel and returns their statuses for the dashboard tile. Each probe
 * has a 2s hard timeout — a hung dependency cannot block the dashboard.
 *
 * Permission: `security:read`. Auto-refreshes from the client every 30s.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getHealthSummary } from '@/services/health.service';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:dashboard:health',
    );
    if (limited) return limited;

    await requirePermission(request, 'security:read');

    const result = await getHealthSummary();
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
