/**
 * GET /api/admin/audit-log/export — Phase 4 B5.
 *
 * Streams the audit log as CSV or JSON, honouring the same filters as the
 * /list route. Permission: `audit:read` AND `audit:export`. Same defence-in-
 * depth pattern as the user export.
 */
import { NextRequest, NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { adminAuditLogExportSchema } from '@/validators/audit.schema';
import {
  buildAuditExportStream,
  countExportableAuditEntries,
  logAuditExport,
  type AuditExportFilters,
} from '@/services/audit.service';

function widenToStartOfDay(date: string | undefined): string | undefined {
  return date ? `${date}T00:00:00.000Z` : undefined;
}

function widenToEndOfDay(date: string | undefined): string | undefined {
  return date ? `${date}T23:59:59.999Z` : undefined;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:audit-log:export',
    );
    if (limited) return limited;

    await requirePermission(request, 'audit:read');
    const { userId: actorUserId } = await requirePermission(request, 'audit:export');

    const params = adminAuditLogExportSchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );

    const filters: AuditExportFilters = {
      userId: params.userId,
      actions: params.actions,
      entityType: params.entityType,
      entityId: params.entityId,
      from: widenToStartOfDay(params.from),
      to: widenToEndOfDay(params.to),
      search: params.search,
    };

    // Count first so the audit-row records the volume the admin pulled.
    const rowCount = await countExportableAuditEntries(filters);

    const stream = buildAuditExportStream(params.format, filters);
    const filename = `audit-log-${todayIso()}.${params.format}`;
    const contentType =
      params.format === 'csv' ? 'text/csv; charset=utf-8' : 'application/json';

    await logAuditExport({
      actorUserId,
      format: params.format,
      filters,
      rowCount,
      ipAddress: request.headers.get('x-forwarded-for'),
      userAgent: request.headers.get('user-agent'),
    });

    return new NextResponse(stream, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
