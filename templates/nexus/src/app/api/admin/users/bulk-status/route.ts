/**
 * POST /api/admin/users/bulk-status — Phase 4 B3.
 *
 * Body: { ids: string[], status: 'active' | 'suspended' }
 *
 * Permission: users:write. Cap: 100 ids per call (validator + service both
 * enforce). Self-inclusion is rejected with 400 ValidationError.
 *
 * Returns the partial-failure shape { data: { processed, failed[] } } so the
 * UI can show "9 of 10 suspended (1 already at that status)" toasts without
 * a second round-trip.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { bulkUpdateStatusSchema } from '@/validators/admin-users.schema';
import { bulkUpdateUserStatus } from '@/services/admin-users.service';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:users:bulk-status',
    );
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(request, 'users:write');

    const body = await request.json();
    const payload = bulkUpdateStatusSchema.parse(body);

    const result = await bulkUpdateUserStatus(payload.ids, payload.status, actorUserId);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
