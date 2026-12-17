import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { listReports } from '@/services/report.service';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import type { ReportStatus } from '@/services/report.service';

/** GET /api/admin/reports — list content reports (admin only). */
export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:reports');
    if (limited) return limited;

    await requireAdmin(request);

    const url = new URL(request.url);
    const statusRaw = url.searchParams.get('status');
    const status =
      statusRaw === 'pending' || statusRaw === 'reviewed' || statusRaw === 'dismissed'
        ? (statusRaw as ReportStatus)
        : undefined;
    const limit = parseLimit(url.searchParams.get('limit'));
    const cursor = url.searchParams.get('cursor') ?? null;

    const page = await listReports({ status, limit, cursor });
    return jsonResponse(page);
  } catch (error) {
    return handleApiError(error, request);
  }
}

function parseLimit(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : undefined;
}
