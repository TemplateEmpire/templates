import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { exportReportsCsv, listReports } from '@/services/crm.service';

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    if (request.nextUrl.searchParams.get('format') === 'csv') {
      return new Response(await exportReportsCsv(session.userId), {
        headers: {
          'Content-Disposition': 'attachment; filename="crm-reports.csv"',
          'Content-Type': 'text/csv; charset=utf-8',
        },
      });
    }
    return jsonResponse(await listReports(session.userId));
  } catch (error) {
    return handleApiError(error, request);
  }
}
