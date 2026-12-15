/**
 * GET /api/admin/dashboard/metrics — Phase 4 B6.
 *
 * Returns the four KPI tiles in the command-center top strip:
 * total users (+ weekly delta), active sessions, audit events 24h
 * (+ delta vs prior 24h), storage used.
 *
 * Permission: `audit:read`. Defence-in-depth: the service is also bounded
 * by indexed predicates so a curious caller can't DoS the table scan.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getSystemMetrics } from '@/services/admin-dashboard.service';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:dashboard:metrics',
    );
    if (limited) return limited;

    await requirePermission(request, 'audit:read');

    const result = await getSystemMetrics();
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
