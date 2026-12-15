/**
 * GET /api/admin/users/import/sessions — Phase 4 B4.
 *
 * Returns the actor's recent import sessions (capped at 100) so the UI's
 * "Recent imports" panel can show a forensic trail of past attempts:
 * `parsed` (abandoned at upload), `validated` (abandoned at preview),
 * `committed` (succeeded), `cancelled` (explicit abandon).
 *
 * Scoped to the actor only — cross-admin visibility belongs to the
 * audit-log surface (B5), not this list.
 *
 * Permission: data:import.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { listRecentImportSessions } from '@/services/import-export.service';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:users:import:sessions',
    );
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(
      request,
      'data:import',
    );

    const url = new URL(request.url);
    const limitParam = Number(url.searchParams.get('limit') ?? '20');
    const limit = Number.isFinite(limitParam) ? limitParam : 20;

    const sessions = await listRecentImportSessions(actorUserId, limit);
    return jsonResponse({ sessions });
  } catch (error) {
    return handleApiError(error, request);
  }
}
