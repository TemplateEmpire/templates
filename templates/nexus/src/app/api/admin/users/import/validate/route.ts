/**
 * POST /api/admin/users/import/validate — Phase 4 B4.
 *
 * Body: { sessionId: string; columnMapping: { name, email, role, status? } }
 *
 * Re-reads the CSV behind the session, applies the mapping, and produces a
 * row-by-row validation report (`{ totalRows, validRows, invalidRows, errors,
 * duplicates, validPreview }`). The report is persisted on the session row so
 * the commit step can replay it without recomputing.
 *
 * Permission: data:import.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { validateImportSchema } from '@/validators/import-export.schema';
import { validateImport } from '@/services/import-export.service';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:users:import:validate',
    );
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(
      request,
      'data:import',
    );

    const body = await request.json();
    const payload = validateImportSchema.parse(body);

    const report = await validateImport({
      sessionId: payload.sessionId,
      columnMapping: payload.columnMapping,
      actorUserId,
    });
    return jsonResponse(report);
  } catch (error) {
    return handleApiError(error, request);
  }
}
