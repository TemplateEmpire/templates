import { NextRequest, NextResponse } from 'next/server';
import { generateCorrelationId, isValidCorrelationId } from '@/lib/correlation-id';

// Routes that do NOT require authentication.
// Everything under /api/* not listed here requires a Bearer token.
const PUBLIC_API_PREFIXES = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/verify-email',
  '/api/auth/resend-verification',
  '/api/auth/magic-link/',
  '/api/auth/oauth/',
  '/api/auth/providers',
  '/api/auth/logout',
  '/api/webhooks/stripe',
  '/api/docs',
  '/api/csp-report',
  '/api/analytics/track',
  '/api/billing/plans',
  // Cookie-consent banner posts here anonymously to mirror the user's choice
  // into the httpOnly `consent` cookie that the server-side consent middleware
  // reads. Anonymous access is required — the visitor may not yet have a
  // session, and the privacy-signal-driven server-side consent path must work on the
  // very first request.
  '/api/consent',
  '/health',
  '/ready',
];

const COOKIE_AUTH_API_PATHS = ['/api/events/demo'];
const COOKIE_AUTH_API_PATTERNS = [
  /^\/api\/uploads\/[^/]+\/download$/,
  /^\/api\/uploads\/file\/.+$/,
];

const AUTH_JSON_WRITE_PREFIXES = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/resend-verification',
  '/api/auth/magic-link/request',
  '/api/auth/magic-link/verify',
];

const CSRF_ORIGIN_GUARDED_PREFIXES = [
  ...AUTH_JSON_WRITE_PREFIXES,
  '/api/auth/refresh',
  '/api/auth/logout',
  '/api/analytics/track',
  '/api/consent',
];

function isPublicRoute(pathname: string): boolean {
  // Non-API routes (pages, assets) are always public at the middleware level
  if (!pathname.startsWith('/api/')) return true;
  return PUBLIC_API_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isCookieAuthRoute(pathname: string): boolean {
  if (COOKIE_AUTH_API_PATHS.includes(pathname)) {
    return true;
  }
  return (
    COOKIE_AUTH_API_PATTERNS.some((pattern) => pattern.test(pathname)) ||
    /^\/api\/activities\/[^/]+\/[^/]+\/stream$/.test(pathname)
  );
}

function isUnsafeMethod(method: string): boolean {
  return method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE';
}

function isAuthJsonWrite(pathname: string): boolean {
  return AUTH_JSON_WRITE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function needsCsrfOriginCheck(pathname: string): boolean {
  return (
    isCookieAuthRoute(pathname) ||
    CSRF_ORIGIN_GUARDED_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  );
}

function configuredAllowedOrigins(requestOrigin: string, isProduction: boolean): string[] {
  const appUrlOrigin = process.env.NEXT_PUBLIC_APP_URL
    ? new URL(process.env.NEXT_PUBLIC_APP_URL).origin
    : requestOrigin;
  const corsOrigins = process.env.CORS_ORIGINS;
  const configured = isProduction
    ? corsOrigins
      ? corsOrigins.split(',').map((s) => s.trim())
      : []
    : (corsOrigins ?? requestOrigin).split(',').map((s) => s.trim());
  return Array.from(new Set([requestOrigin, appUrlOrigin, ...configured].filter(Boolean)));
}

function hasAllowedRequestOrigin(request: NextRequest, isProduction: boolean): boolean {
  const allowedOrigins = configuredAllowedOrigins(request.nextUrl.origin, isProduction);
  const origin = request.headers.get('Origin');
  if (origin) return allowedOrigins.includes(origin);

  const referer = request.headers.get('Referer');
  if (!referer) return false;
  try {
    return allowedOrigins.includes(new URL(referer).origin);
  } catch {
    return false;
  }
}

/**
 * Headers for a reply the proxy sends itself. NextResponse.next() adds
 * x-middleware-* headers, and on a 401 they would tell Next.js to ignore the
 * reply and carry on to the route handler.
 */
function replyHeaders(response: NextResponse): Headers {
  const headers = new Headers(response.headers);
  for (const name of response.headers.keys()) {
    if (name.startsWith('x-middleware-')) headers.delete(name);
  }
  return headers;
}

function generateCspNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  if (typeof btoa === 'function') {
    return btoa(binary);
  }
  return Buffer.from(bytes).toString('base64');
}

export function proxy(request: NextRequest): NextResponse {
  const nonce = generateCspNonce();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  const incomingId = requestHeaders.get('x-correlation-id');
  const correlationId =
    incomingId && isValidCorrelationId(incomingId) ? incomingId : generateCorrelationId();
  requestHeaders.set('x-correlation-id', correlationId);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  const isProduction = process.env.NODE_ENV === 'production';

  // ─── Browser privacy signal mirror ─────────────────
  // If the request carries `Sec-GPC: 1` or `DNT: 1` and we don't yet have a
  // consent cookie, persist a deny so subsequent requests are O(1) and the
  // cookie banner JS doesn't render. Honouring GPC is a binding signal under
  // CCPA/CPRA + 19 other US state privacy laws; DNT is treated as the same
  // explicit opt-out for developer credibility and legal-page accuracy.
  const hasPrivacyOptOut =
    request.headers.get('Sec-GPC') === '1' || request.headers.get('DNT') === '1';
  if (hasPrivacyOptOut && !request.cookies.get('consent')) {
    const consentValue = encodeURIComponent(
      JSON.stringify({ analytics: false, marketing: false, source: 'gpc' }),
    );
    response.cookies.set('consent', consentValue, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  // ─── Correlation ID ─────────────────────────────────
  response.headers.set('X-Correlation-Id', correlationId);

  // ─── Security Headers ──────────────────────────────
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set('Cross-Origin-Resource-Policy', 'same-site');
  if (isProduction) {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  // CSP baseline:
  // - Strict defaults: object-src none, frame-ancestors none, base-uri self, form-action self.
  // - Nonce-based script policy (no unsafe-inline for scripts).
  // - Restrict unsafe-eval to development only (Turbopack HMR).
  const scriptSrc = isProduction
    ? `script-src 'self' 'nonce-${nonce}'`
    : `script-src 'self' 'nonce-${nonce}' 'unsafe-eval'`;
  const cspReportUrl = `${request.nextUrl.origin}/api/csp-report`;
  response.headers.set('Reporting-Endpoints', `csp-endpoint="${cspReportUrl}"`);
  response.headers.set(
    'Report-To',
    JSON.stringify({
      group: 'csp-endpoint',
      max_age: 10886400,
      endpoints: [{ url: cspReportUrl }],
    }),
  );
  response.headers.set(
    'Content-Security-Policy',
    `default-src 'self'; ${scriptSrc}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; report-to csp-endpoint; report-uri /api/csp-report`,
  );
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  );

  // ─── CORS ──────────────────────────────────────────
  const origin = request.headers.get('Origin');
  if (origin) {
    const corsOrigins = process.env.CORS_ORIGINS;

    // In production, CORS_ORIGINS must be explicitly configured.
    // In dev, default to localhost:3000.
    const allowedOrigins = isProduction
      ? corsOrigins
        ? corsOrigins.split(',').map((s) => s.trim())
        : []
      : (corsOrigins ?? 'http://localhost:3000').split(',').map((s) => s.trim());

    if (allowedOrigins.includes(origin)) {
      response.headers.set('Access-Control-Allow-Origin', origin);
      response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
      response.headers.set(
        'Access-Control-Allow-Headers',
        'Authorization, Content-Type, X-Correlation-Id',
      );
      response.headers.set('Access-Control-Allow-Credentials', 'true');
      response.headers.set('Access-Control-Max-Age', '86400');
    }
    // Vary: Origin prevents caches from serving a CORS response intended for one origin to another.
    response.headers.append('Vary', 'Origin');
    // If origin is not in allowedOrigins, no CORS headers are set → browser blocks the request.
  }

  // Handle preflight
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, { status: 204, headers: replyHeaders(response) });
  }

  if (isUnsafeMethod(request.method) && needsCsrfOriginCheck(request.nextUrl.pathname)) {
    if (!hasAllowedRequestOrigin(request, isProduction)) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN_ORIGIN', message: 'Request origin is not allowed' } },
        { status: 403, headers: replyHeaders(response) },
      );
    }
  }

  if (isUnsafeMethod(request.method) && isAuthJsonWrite(request.nextUrl.pathname)) {
    const contentType = request.headers.get('content-type') ?? '';
    if (!contentType.toLowerCase().startsWith('application/json')) {
      return NextResponse.json(
        {
          error: {
            code: 'UNSUPPORTED_MEDIA_TYPE',
            message: 'Content-Type must be application/json',
          },
        },
        { status: 415, headers: replyHeaders(response) },
      );
    }
  }

  // Middleware checks that protected API routes have an Authorization header.
  // Actual token validation happens in route handlers via auth helpers from
  // `@/lib/auth/get-session`.
  // This catches routes where a developer forgot to add auth. Browser
  // EventSource/download routes are excluded because they cannot always attach
  // Authorization headers; those handlers validate the httpOnly refresh cookie
  // before serving protected data.
  if (!isPublicRoute(request.nextUrl.pathname) && !isCookieAuthRoute(request.nextUrl.pathname)) {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401, headers: replyHeaders(response) },
      );
    }
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
