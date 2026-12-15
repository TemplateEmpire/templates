/**
 * POST /api/admin/users/import/cancel — Phase 4 B4.
 *
 * Body: { sessionId: string }
 *
 * Marks an in-progress (`parsed` or `validated`) session as `cancelled`.
 * Idempotent on already-cancelled rows; refuses to cancel a committed
 * session (cannot un-commit). Audit-logged so a forensic walk-back pairs
 * the cancel with the validate that preceded it.
 *
 * Permission: data:import.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { cancelImportSchema } from '@/validators/import-export.schema';
import { cancelImport } from '@/services/import-export.service';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:users:import:cancel',
    );
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(
      request,
      'data:import',
    );

    const body = await request.json();
    const payload = cancelImportSchema.parse(body);

    const result = await cancelImport({
      sessionId: payload.sessionId,
      actorUserId,
    });
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
