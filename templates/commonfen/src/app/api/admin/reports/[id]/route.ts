import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/get-session';
import { removeReportedContent, updateReportStatus } from '@/services/report.service';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';
import { ValidationError } from '@/lib/errors';

const bodySchema = z.object({
  /** `removed` takes the reported content down and marks the report reviewed. */
  status: z.enum(['reviewed', 'dismissed', 'removed']),
});

/** PATCH /api/admin/reports/[id] — update report status (admin only). */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'admin:report-update');
    if (limited) return limited;

    const session = await requireAdmin(request);
    const { id: reportId } = await context.params;
    validateUUID(reportId, 'report id');

    const body = await request.json().catch(() => ({}));
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues.map((e) => ({ field: String(e.path[0] ?? 'body'), message: e.message })));
    }

    const { status } = parsed.data;
    if (status === 'removed') await removeReportedContent(session.userId, reportId);
    else await updateReportStatus(session.userId, reportId, status);

    const action = status === 'removed'
      ? 'admin.report.content_removed'
      : status === 'reviewed' ? 'admin.report.reviewed' : 'admin.report.dismissed';
    await logAction({
      userId: session.userId,
      action,
      details: { reportId },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse({ status });
  } catch (error) {
    return handleApiError(error, request);
  }
}
