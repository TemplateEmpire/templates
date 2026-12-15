/**
 * GET /api/admin/audit-log/[id] — Phase 4 B5.
 *
 * Fetch a single audit-log entry for the detail drawer. Permission: `audit:read`.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { getAdminAuditLogEntry } from '@/services/audit.service';
import { NotFoundError } from '@/lib/errors';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:audit-log:detail',
    );
    if (limited) return limited;

    await requirePermission(request, 'audit:read');

    const { id } = await context.params;
    validateUUID(id, 'id');

    const entry = await getAdminAuditLogEntry(id);
    if (!entry) {
      throw new NotFoundError('AuditLogEntry', id);
    }

    return jsonResponse({ entry });
  } catch (error) {
    return handleApiError(error, request);
  }
}
