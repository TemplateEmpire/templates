import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError } from '@/lib/api-utils';
import { analyticsExportSchema } from '@/validators/analytics.schema';
import { exportCsv } from '@/services/analytics.service';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

const MAX_EXPORT_ROWS = 10_000;

export async function GET(request: NextRequest) {
  try {
    const session = await requireAdmin(request);

    // Stricter per-admin rate limit for export (prevents rapid bulk data exfiltration)
    const limited = await rateLimitResponse(request, RATE_LIMITS.analyticsExport, `analytics:export:${session.userId}`);
    if (limited) return limited;
    const params = analyticsExportSchema.parse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    const csv = await exportCsv(params.period, MAX_EXPORT_ROWS);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="analytics-${params.period}.csv"`,
      },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
