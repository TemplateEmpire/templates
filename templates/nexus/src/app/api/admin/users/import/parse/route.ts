/**
 * POST /api/admin/users/import/parse — Phase 4 B4.
 *
 * Body: { uploadId: string; entityType?: string }
 *
 * Reads the uploaded CSV, parses the header + a sample slice, persists a
 * fresh `import_sessions` row in `status='parsed'`, and returns the metadata
 * the UI's column-mapping step needs.
 *
 * Permission: data:import. The upload must be owned by the actor (the
 * service rejects cross-user uploadIds with NotFoundError → 404, matching
 * the existing uploads-service contract).
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { parseImportSchema } from '@/validators/import-export.schema';
import { parseCsvUpload } from '@/services/import-export.service';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:users:import:parse',
    );
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(
      request,
      'data:import',
    );

    const body = await request.json();
    const payload = parseImportSchema.parse(body);

    const result = await parseCsvUpload({
      uploadId: payload.uploadId,
      entityType: payload.entityType,
      actorUserId,
    });
    return jsonResponse(result, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
