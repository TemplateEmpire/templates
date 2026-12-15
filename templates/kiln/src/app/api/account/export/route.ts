import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getClientIp, rateLimitResponse, rateLimitUserResponse } from '@/lib/rate-limit';
import { collectUserData } from '@/lib/compliance/dsar';
import { logAction } from '@/services/audit.service';

/**
 * POST /api/account/export — DSAR / data portability.
 *
 * Authenticated user requests a JSON export of all data we hold about them.
 * Returns the JSON inline (suitable for accounts up to a few MB) along with
 * a `Content-Disposition: attachment` header so browsers offer it as a file
 * download. Larger accounts can extend this route with object-storage or
 * email delivery and document that fork-specific workflow in SITE_CONFIG.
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
    const userLimited = await rateLimitUserResponse(
      session.userId,
      { limit: 5, windowMs: 60 * 60 * 1000 },
      'account:export',
    );
    if (userLimited) return userLimited;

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
    response.headers.set('Cache-Control', 'private, max-age=0, no-store');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
