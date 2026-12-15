import { NextRequest } from 'next/server';
import { z } from 'zod';
import {
  CONSENT_COOKIE,
  CONSENT_COOKIE_MAX_AGE_SECONDS,
  encodeConsentCookie,
  getConsent,
} from '@/lib/compliance/consent';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { logAction } from '@/services/audit.service';
import { logger } from '@/lib/logger';
import { getClientIp, rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * POST /api/consent — record the user's cookie-consent choice in a httpOnly
 * cookie that the server middleware reads on every subsequent request.
 *
 * Called from the cookie-consent banner component immediately after the user
 * clicks Accept or Reject, and from any server-rendered "manage consent"
 * surface a developer adds under account settings.
 *
 * Anonymous calls are accepted — the choice is per-browser, not per-user.
 * If a user is logged in we additionally write an audit_log entry so the
 * consent history is auditable for developers responding to DSAR / regulator
 * requests.
 */
const consentSchema = z.object({
  analytics: z.boolean(),
  marketing: z.boolean(),
  source: z.enum(['banner', 'gpc', 'settings']),
});

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.consent, 'consent:update');
    if (limited) return limited;

    const requested = consentSchema.parse(await readJsonBody(request));

    const previous = getConsent(request);
    const body =
      previous.source === 'gpc'
        ? { analytics: false, marketing: false, source: 'gpc' as const }
        : requested;
    const response = jsonResponse({ ok: true });
    response.cookies.set(CONSENT_COOKIE, encodeConsentCookie(body), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: CONSENT_COOKIE_MAX_AGE_SECONDS,
    });

    // Best-effort audit log when we can identify the user — never block on it.
    try {
      const userId = await tryGetUserId(request);
      if (userId) {
        await logAction({
          userId,
          action: 'consent.updated',
          details: {
            previous: {
              analytics: previous.analytics,
              marketing: previous.marketing,
              source: previous.source,
            },
            next: body,
          },
          ipAddress: getClientIp(request),
          userAgent: request.headers.get('user-agent'),
        });
      }
    } catch (err) {
      logger.warn({ err }, 'consent: audit log write failed (non-fatal)');
    }

    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}

/** Returns null (not throws) when no valid session — anonymous consent is allowed. */
export async function DELETE(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.consent, 'consent:reset');
    if (limited) return limited;

    const response = jsonResponse({ ok: true });
    response.cookies.set(CONSENT_COOKIE, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}

async function tryGetUserId(request: NextRequest): Promise<string | null> {
  try {
    const { getSession } = await import('@/lib/auth/get-session');
    const session = await getSession(request);
    return session?.userId ?? null;
  } catch {
    return null;
  }
}
