/**
 * Server-side consent helpers — opt-out preference signals and analytics
 * consent gates.
 *
 * The cookie consent banner mirrors the user's choice into a httpOnly `consent`
 * cookie via POST /api/consent. Route handlers and middleware read that cookie
 * via `getConsent(request)` and use it to gate server-side analytics SDK
 * initialisation, marketing pixel emission, etc.
 *
 * Server-side default-deny: if no cookie is present AND no opt-out preference
 * header is set, the user has not yet been shown the banner — treat consent as
 * `{analytics: false, marketing: false}` until they click Accept. This is the
 * ePrivacy / PECR requirement: non-essential SDKs cannot fire before consent.
 */

import type { NextRequest } from 'next/server';

export interface ServerConsent {
  analytics: boolean;
  marketing: boolean;
  /** Where the consent record came from. 'none' means the user has not yet decided. */
  source: 'banner' | 'gpc' | 'settings' | 'none';
}

const COOKIE_NAME = 'consent';

const DEFAULT_DENY: ServerConsent = {
  analytics: false,
  marketing: false,
  source: 'none',
};

interface CookieReader {
  get: (name: string) => { value: string } | undefined;
  has?: (name: string) => boolean;
}

interface RequestHeaderReader {
  get: (name: string) => string | null;
}

interface ConsentReadable {
  cookies: CookieReader;
  headers: RequestHeaderReader;
}

/**
 * Read consent state from a request. Honours `Sec-GPC: 1` and `DNT: 1` even
 * when no cookie is set (so the very first request from an opt-out browser is still
 * treated as a deny). The middleware (see `proxy.ts`) is responsible for
 * persisting the signal-derived deny back into the cookie so subsequent reads
 * are O(1).
 *
 * Accepts both NextRequest (route handlers) and the headers/cookies pair from
 * server components — the duck-typed interface above means we don't drag the
 * Next.js types into every caller.
 */
export function getConsent(req: ConsentReadable | NextRequest): ServerConsent {
  // Browser privacy signals take priority — even if a stale cookie says
  // analytics:true, Sec-GPC:1 or DNT:1 is treated as a fresh non-essential-cookie
  // opt-out. Honour the live signal.
  const gpcHeader = req.headers.get('Sec-GPC') ?? req.headers.get('sec-gpc');
  const dntHeader = req.headers.get('DNT') ?? req.headers.get('dnt');
  if (gpcHeader === '1' || dntHeader === '1') {
    return { analytics: false, marketing: false, source: 'gpc' };
  }

  const raw = req.cookies.get(COOKIE_NAME)?.value;
  if (!raw) return DEFAULT_DENY;

  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<ServerConsent>;
    return {
      analytics: !!parsed.analytics,
      marketing: !!parsed.marketing,
      source: parsed.source === 'gpc' || parsed.source === 'settings' ? parsed.source : 'banner',
    };
  } catch {
    // Malformed cookie — fail closed.
    return DEFAULT_DENY;
  }
}

/**
 * Encode a consent record into the cookie payload.
 * Used by the POST /api/consent route handler.
 */
export function encodeConsentCookie(state: {
  analytics: boolean;
  marketing: boolean;
  source: 'banner' | 'gpc' | 'settings';
}): string {
  return encodeURIComponent(
    JSON.stringify({
      analytics: state.analytics,
      marketing: state.marketing,
      source: state.source,
    }),
  );
}

export const CONSENT_COOKIE = COOKIE_NAME;
/** 12-month consent recall — matches ePrivacy guidance. */
export const CONSENT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/**
 * Drop-in shim for developers integrating server-side analytics. Wrap the real
 * SDK and check consent on every call.
 *
 * Example:
 *   const analytics = getAnalytics(request);
 *   analytics.track('checkout_complete', { plan: 'pro' });   // no-op if denied
 */
export function getAnalytics(req: ConsentReadable | NextRequest): {
  track: (event: string, props?: Record<string, unknown>) => void;
  identify: (userId: string, traits?: Record<string, unknown>) => void;
} {
  const consent = getConsent(req);
  if (!consent.analytics) {
    return {
      track: () => {},
      identify: () => {},
    };
  }
  // Consent granted — developers replace this no-op with their real SDK init.
  // Kept as a no-op because the template ships no analytics provider.
  return {
    track: () => {},
    identify: () => {},
  };
}
