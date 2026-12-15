/**
 * GET /api/admin/users/export — Phase 4 B4.
 *
 * Streams the active user table as CSV or JSON honouring the same
 * (status / role / createdFrom / createdTo) filters the /list route accepts.
 *
 * Permission gate: users:read AND data:export. Both must be granted —
 * `users:read` to look at user data at all, `data:export` to leave with it.
 *
 * Streaming pattern: see `buildExportStream` in import-export.service.ts —
 * paginated 500-row batches inside a ReadableStream so memory stays bounded
 * even for 10k+ row exports.
 *
 * Auth note: this template uses Bearer-token auth (`Authorization` header)
 * rather than cookie sessions, so a plain `<a href>` / `window.location` will
 * not carry the token. The UI uses `fetchWithAuth` to GET this route, then
 * builds a `Blob` URL client-side and triggers the download. The server side
 * still streams — only the client buffers the result.
 */
import { NextRequest, NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-utils';
import { requirePermission } from '@/lib/auth/require-permission';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { exportQuerySchema } from '@/validators/import-export.schema';
import {
  buildExportStream,
  countExportableUsers,
  logExport,
  type ExportFilters,
} from '@/services/import-export.service';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.general,
      'admin:users:export',
    );
    if (limited) return limited;

    // Defence-in-depth: both slugs. `users:read` gates "may see user data";
    // `data:export` gates "may take user data off-platform". A future
    // compliance role could grant only `users:read` (read in app, no export).
    await requirePermission(request, 'users:read');
    const { userId: actorUserId } = await requirePermission(
      request,
      'data:export',
    );

    const params = exportQuerySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams),
    );

    const filters: ExportFilters = {
      status: params.status,
      role: params.role,
      createdFrom: params.createdFrom,
      createdTo: params.createdTo,
    };

    // Count first (cheap, indexed) so the audit log records the volume the
    // admin pulled. Done before streaming because the stream consumer is the
    // browser; we don't get a post-stream callback in serverless.
    const rowCount = await countExportableUsers(filters);

    const stream = buildExportStream(params.format, filters);
    const filename = `users-export-${todayIso()}.${params.format}`;
    const contentType =
      params.format === 'csv' ? 'text/csv; charset=utf-8' : 'application/json';

    // Audit-log the export. Awaited so the row exists before we hand off
    // the stream — better to delay the first byte by ~10ms than risk losing
    // the audit row to a connection drop mid-stream.
    await logExport({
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
