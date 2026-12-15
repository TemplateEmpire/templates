/**
 * GET /api/admin/audit-log/list — Phase 4 B5.
 *
 * Paginated, filterable, searchable view of the audit log for admin use.
 * Permission: `audit:read`. Differs from `/api/audit-logs` (the user-scoped
 * legacy route): admins see ALL rows, joined to `users` for who-did-it, with
 * multi-action and entity-scope filters.
 *
 * Returns the DataTable-compatible shape so the viewer can compose against
 * the Phase 3.4 primitive without a transform.
 */
import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import {
  adminAuditLogQuerySchema,
  parseAdminAuditSort,
} from '@/validators/audit.schema';
import {
  queryAdminAuditLogs,
  type AdminAuditQueryFilters,
} from '@/services/audit.service';

function widenToEndOfDay(date: string | undefined): string | undefined {
  return date ? `${date}T23:59:59.999Z` : undefined;
}

function widenToStartOfDay(date: string | undefined): string | undefined {
  return date ? `${date}T00:00:00.000Z` : undefined;
}

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:audit-log:list',
    );
    if (limited) return limited;

    await requirePermission(request, 'audit:read');

    const params = adminAuditLogQuerySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );

    const filters: AdminAuditQueryFilters = {
      page: params.page,
      pageSize: params.pageSize,
      sort: parseAdminAuditSort(params.sort),
      search: params.search,
      userId: params.userId,
      actions: params.actions,
      entityType: params.entityType,
      entityId: params.entityId,
      from: widenToStartOfDay(params.from),
      to: widenToEndOfDay(params.to),
    };

    const result = await queryAdminAuditLogs(filters);

    return jsonResponse({
      items: result.items,
      meta: result.meta,
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
