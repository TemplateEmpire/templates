import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getClientIp, rateLimitResponse } from '@/lib/rate-limit';
import { collectUserData } from '@/lib/compliance/dsar';
import { logAction } from '@/services/audit.service';

/**
 * POST /api/account/export — DSAR / data portability.
 *
 * Authenticated user requests a JSON export of all data we hold about them.
 * Returns the JSON inline (suitable for accounts up to a few MB) along with
 * a `Content-Disposition: attachment` header so browsers offer it as a file
 * download. Larger accounts can switch `SITE_CONFIG.compliance.dsarDelivery`
 * to `'signed-url'` or `'email-attachment'` and wire object-storage or email
 * delivery in their fork.
 *
 * Rate-limited per user to prevent abuse / DoS via repeated full-table scans.
 *
 * Writes a `data_export.requested` audit-log entry on success.
 */
export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(
      request,
      // 5 exports per hour per IP — generous for legitimate use, tight enough
      // that an attacker can't pin the database with full-table scans.
      { limit: 5, windowMs: 60 * 60 * 1000 },
      'account:export',
    );
    if (limited) return limited;

    const session = await requireSession(request);

    const data = await collectUserData(session.userId);

    await logAction({
      userId: session.userId,
      action: 'data_export.requested',
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
      details: { schemaVersion: data.schemaVersion, source: data.source },
    });

    const filename = `data-export-${session.userId}-${new Date().toISOString().slice(0, 10)}.json`;
    const response = jsonResponse(data);
    response.headers.set('Content-Disposition', `attachment; filename="${filename}"`);
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
