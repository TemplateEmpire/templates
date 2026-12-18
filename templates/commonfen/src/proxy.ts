import { NextRequest, NextResponse } from 'next/server';
import { generateCorrelationId, isValidCorrelationId } from '@/lib/correlation-id';
import { REFRESH_TOKEN_COOKIE } from '@/lib/auth/cookie';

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
  // Cookie-consent banner posts here anonymously to mirror the user's choice
  // into the httpOnly `consent` cookie that the server-side consent middleware
  // reads. Anonymous access is required — the visitor may not yet have a
  // session, and the GPC-driven server-side consent path must work on the
  // very first request.
  '/api/consent',
  '/health',
  '/ready',
];

const OPTIONAL_GET_API_PATHS = ['/api/feed/explore', '/api/notifications/stream', '/api/events/demo'];
const UUID_PATTERN = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';
const ENTITY_TYPE_PATTERN = '[a-z][a-z0-9_-]{0,63}';

const OPTIONAL_GET_API_PATTERNS = [
  new RegExp(`^/api/posts/media/${UUID_PATTERN}/download$`),
  new RegExp(`^/api/users/${UUID_PATTERN}/(profile|posts|reposts)$`),
  new RegExp(`^/api/posts/${UUID_PATTERN}(/comments)?$`),
  new RegExp('^/api/hashtags/[^/]+$'),
  new RegExp(`^/api/uploads/${UUID_PATTERN}/download$`),
  new RegExp('^/api/uploads/file/.+$'),
  new RegExp(`^/api/activities/${ENTITY_TYPE_PATTERN}/${UUID_PATTERN}/stream$`),
];

function canonicalApiPath(pathname: string): string {
  return pathname.startsWith('/api/v1/')
    ? `/api/${pathname.slice('/api/v1/'.length)}`
    : pathname;
}

function isPublicRoute(pathname: string): boolean {
  // Non-API routes (pages, assets) are always public at the middleware level
  if (!pathname.startsWith('/api/')) return true;
  // For /api/v1/* legacy routes, check if the canonical /api/* path is public.
  // Protected v1 routes still require a Bearer token at the middleware level.
  return PUBLIC_API_PREFIXES.some((prefix) => canonicalApiPath(pathname).startsWith(prefix));
}

function isOptionalGetRoute(pathname: string, method: string): boolean {
  if (method !== 'GET') return false;
  const canonicalPath = canonicalApiPath(pathname);
  return (
    OPTIONAL_GET_API_PATHS.includes(canonicalPath) ||
    OPTIONAL_GET_API_PATTERNS.some((pattern) => pattern.test(canonicalPath))
  );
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

/**
 * True when the request carries something to sign in with. The route handler
 * still checks that it is valid. Event streams and download links cannot send a
 * token, so a GET may carry the httpOnly refresh cookie instead.
 */
function hasCredentials(request: NextRequest): boolean {
  if (request.headers.get('authorization')?.startsWith('Bearer ')) return true;
  return request.method === 'GET' && request.cookies.has(REFRESH_TOKEN_COOKIE);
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
  // - Scalar API docs assets are allowed only on /api/docs.
  const isApiDocsRoute = request.nextUrl.pathname === '/api/docs';
  const scalarScriptSrc = isApiDocsRoute ? ' https://cdn.jsdelivr.net' : '';
  const scalarStyleSrc = isApiDocsRoute ? ' https://cdn.jsdelivr.net' : '';
  const scalarFontSrc = isApiDocsRoute ? ' https://cdn.jsdelivr.net https://fonts.scalar.com' : '';
  const scalarConnectSrc = isApiDocsRoute ? ' https://api.scalar.com' : '';
  const scriptSrc = isProduction
    ? `script-src 'self' 'nonce-${nonce}'${scalarScriptSrc}`
    : `script-src 'self' 'nonce-${nonce}' 'unsafe-eval'${scalarScriptSrc}`;
  const styleSrc = `style-src 'self' 'unsafe-inline'${scalarStyleSrc}`;
  const fontSrc = `font-src 'self' data:${scalarFontSrc}`;
  const connectSrc = `connect-src 'self'${scalarConnectSrc}`;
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
    `default-src 'self'; ${scriptSrc}; ${styleSrc}; img-src 'self' data: https:; ${fontSrc}; ${connectSrc}; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; report-to csp-endpoint; report-uri /api/csp-report`,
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
      ? (corsOrigins ? corsOrigins.split(',').map((s) => s.trim()) : [])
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

  // Middleware checks that protected API routes carry a token or sign-in cookie.
  // Actual token validation happens via auth helpers from '@/lib/auth/get-session'.
  // This catches routes where a developer forgot to add auth.
  if (
    !isPublicRoute(request.nextUrl.pathname) &&
    !isOptionalGetRoute(request.nextUrl.pathname, request.method)
  ) {
    if (!hasCredentials(request)) {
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
