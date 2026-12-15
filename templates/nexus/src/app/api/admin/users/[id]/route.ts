import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { updateUserAsAdminSchema } from '@/validators/admin-users.schema';
import {
  getUserDetail,
  softDeleteUser,
  updateUserAsAdmin,
} from '@/services/admin-users.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/users/[id] — fetch full user detail for the admin drawer.
 * Permission: users:read
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:users:get');
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(request, 'users:read');
    const { id } = await context.params;

    const detail = await getUserDetail(id, actorUserId);
    return jsonResponse(detail);
  } catch (error) {
    return handleApiError(error, request);
  }
}

/**
 * PATCH /api/admin/users/[id] — update name / role / status as admin.
 * Permission: users:write (and roles:assign for role changes).
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:users:patch');
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(request, 'users:write');
    const { id } = await context.params;

    const body = await request.json();
    const patches = updateUserAsAdminSchema.parse(body);

    const detail = await updateUserAsAdmin(id, patches, actorUserId);
    return jsonResponse(detail);
  } catch (error) {
    return handleApiError(error, request);
  }
}

/**
 * DELETE /api/admin/users/[id] — admin-triggered soft-delete with PII anonymisation.
 * Permission: users:delete
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:users:delete');
    if (limited) return limited;

    const { userId: actorUserId } = await requirePermission(request, 'users:delete');
    const { id } = await context.params;

    const result = await softDeleteUser(id, actorUserId);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
