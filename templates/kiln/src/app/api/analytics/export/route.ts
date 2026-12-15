import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError } from '@/lib/api-utils';
import { analyticsExportSchema } from '@/validators/analytics.schema';
import { exportCsv } from '@/services/analytics.service';
import { rateLimitUserResponse, RATE_LIMITS } from '@/lib/rate-limit';

const MAX_EXPORT_ROWS = 10_000;

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);

    // Stricter per-user rate limit for CSV export (prevents rapid bulk data exfiltration)
    const limited = await rateLimitUserResponse(
      session.userId,
      RATE_LIMITS.analyticsExport,
      'analytics:export',
    );
    if (limited) return limited;
    const params = analyticsExportSchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const csv = await exportCsv(
      params.period,
      MAX_EXPORT_ROWS,
      params.start,
      params.end,
      session.role === 'admin' ? undefined : { userId: session.userId },
    );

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
