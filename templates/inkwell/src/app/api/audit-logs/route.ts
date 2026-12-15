import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { auditLogQuerySchema } from '@/validators/audit.schema';
import { queryAuditLogs } from '@/services/audit.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'audit-logs');
    if (limited) return limited;
    const session = await requireSession(request);

    const params = auditLogQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams),
    );

    // Non-admin users can only see their own audit entries
    const filters = {
      ...params,
      userId: session.role !== 'admin' ? session.userId : undefined,
    };

    const result = await queryAuditLogs(filters);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
