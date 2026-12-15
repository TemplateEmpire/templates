/**
 * POST /api/admin/users/bulk-delete — Phase 4 B3.
 *
 * Body: { ids: string[] }
 *
 * Permission: users:delete. Cap: 100 ids. Self-inclusion rejected.
 * Already-deleted rows are reported as `failed[]` (idempotent skip), not as
 * an error — re-running the same payload is safe.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { bulkDeleteSchema } from '@/validators/admin-users.schema';
import { bulkSoftDeleteUsers } from '@/services/admin-users.service';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:users:bulk-delete',
    );
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(request, 'users:delete');

    const body = await request.json();
    const payload = bulkDeleteSchema.parse(body);

    const result = await bulkSoftDeleteUsers(payload.ids, actorUserId);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
