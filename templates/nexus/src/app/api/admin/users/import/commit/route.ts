/**
 * POST /api/admin/users/import/commit — Phase 4 B4.
 *
 * Body: { sessionId: string }
 *
 * Re-derives the validated row set from the upload + persisted columnMapping,
 * then transactionally inserts. Race-condition rows (a parallel admin
 * inviting the same email between validate and commit) surface in
 * `result.failed[]` rather than aborting — partial success is the spec
 * intent.
 *
 * Permission: data:import.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { commitImportSchema } from '@/validators/import-export.schema';
import { commitImport } from '@/services/import-export.service';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:users:import:commit',
    );
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(
      request,
      'data:import',
    );

    const body = await request.json();
    const payload = commitImportSchema.parse(body);

    const result = await commitImport({
      sessionId: payload.sessionId,
      actorUserId,
    });
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
