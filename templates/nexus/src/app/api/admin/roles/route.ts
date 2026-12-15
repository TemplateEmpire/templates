import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import {
  listPermissionsByGroup,
  listRoles,
} from '@/services/rbac.service';
import { getRoleUsageCounts } from '@/services/admin-users.service';

/**
 * GET /api/admin/roles — predefined roles + permission matrix + per-role
 * user counts for the /roles admin page.
 *
 * Permission: roles:read
 */
export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:roles');
    if (limited) return limited;

    await requirePermission(request, 'roles:read');

    const [roles, permissionsByGroup, usage] = await Promise.all([
      listRoles(),
      listPermissionsByGroup(),
      getRoleUsageCounts(),
    ]);

    const usageBySlug = new Map<string, number>();
    for (const row of usage) usageBySlug.set(row.slug, row.count);

    const enriched = roles.map((role) => ({
      ...role,
      userCount: usageBySlug.get(role.slug) ?? 0,
    }));

    return jsonResponse({
      roles: enriched,
      permissionsByGroup,
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
