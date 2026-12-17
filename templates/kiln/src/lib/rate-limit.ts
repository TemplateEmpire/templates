import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { rateLimits } from '@/lib/db/schema';
import { logger } from '@/lib/logger';
import { hashRateLimitSubject, hashRateLimitUserId } from '@/lib/rate-limit-keys';

interface RateLimitConfig {
  /** Max requests allowed in the window */
  limit: number;
  /** Window size in milliseconds */
  windowMs: number;
}

interface WindowEntry {
  timestamps: number[];
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetMs: number;
}

// Primary store: PostgreSQL table (shared by all Node workers/processes).
// Fallback: in-memory (used only if DB is unavailable).
const memoryFallbackStore = new Map<string, WindowEntry>();

// Periodic cleanup to prevent memory leaks
const CLEANUP_INTERVAL = 60_000; // 1 minute
let lastCleanup = Date.now();
let maxWindowMs = 0; // Track largest window to avoid pruning entries from longer windows

function cleanupMemory(now: number): void {
  const cutoff = now - maxWindowMs;
  for (const [key, entry] of memoryFallbackStore) {
    entry.timestamps = entry.timestamps.filter((t) => t > cutoff);
    if (entry.timestamps.length === 0) {
      memoryFallbackStore.delete(key);
    }
  }
}

async function cleanupDb(now: number): Promise<void> {
  const staleBefore = now - maxWindowMs;
  await db.delete(rateLimits)
    .where(sql`${rateLimits.windowStartMs} < ${staleBefore}`);
}

async function cleanup(now: number): Promise<void> {
  if (now - lastCleanup < CLEANUP_INTERVAL) return;
  lastCleanup = now;

  cleanupMemory(now);
  try {
    await cleanupDb(now);
  } catch (err) {
    logger.warn({ err }, 'rate-limit: DB cleanup failed; in-memory cleanup still ran');
  }
}

function checkRateLimitMemory(key: string, config: RateLimitConfig): RateLimitResult {
  const now = Date.now();
  const cutoff = now - config.windowMs;

  let entry = memoryFallbackStore.get(key);
  if (!entry) {
    entry = { timestamps: [] };
    memoryFallbackStore.set(key, entry);
  }

  // Remove expired timestamps (sliding window)
  entry.timestamps = entry.timestamps.filter((t) => t > cutoff);

  if (entry.timestamps.length >= config.limit) {
    const oldestInWindow = entry.timestamps[0]!;
    const resetMs = oldestInWindow + config.windowMs - now;
    return {
      allowed: false,
      remaining: 0,
      resetMs: Math.max(resetMs, 0),
    };
  }

  entry.timestamps.push(now);
  const remaining = config.limit - entry.timestamps.length;

  const resetMs = entry.timestamps.length > 0
    ? entry.timestamps[0]! + config.windowMs - now
    : config.windowMs;

  return { allowed: true, remaining, resetMs };
}

/**
 * Check rate limit for a given key.
 * Returns { allowed, remaining, resetMs } where:
 *  - allowed: whether the request is within the limit
 *  - remaining: how many requests are left in the window
 *  - resetMs: time until the window resets (oldest entry expires)
 */
export async function checkRateLimit(
  key: string,
  config: RateLimitConfig,
): Promise<RateLimitResult> {
  const now = Date.now();
  const windowStartMs = now - (now % config.windowMs);
  const resetMs = Math.max(windowStartMs + config.windowMs - now, 0);

  if (config.windowMs > maxWindowMs) {
    maxWindowMs = config.windowMs;
  }
  await cleanup(now);

  try {
    // Single atomic upsert — avoids the lost-update race two concurrent requests
    // saw with read-then-update. The CASE expression resets the counter on a new
    // window and increments otherwise. We then enforce the limit on the returned
    // hit_count rather than on a pre-read value.
    const updatedAtIso = new Date(now).toISOString();
    const result = await db
      .insert(rateLimits)
      .values({
        key,
        windowStartMs,
        hitCount: 1,
        updatedAt: updatedAtIso,
      })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: {
          windowStartMs: sql`CASE WHEN ${rateLimits.windowStartMs} = ${windowStartMs} THEN ${rateLimits.windowStartMs} ELSE ${windowStartMs} END`,
          hitCount: sql`CASE WHEN ${rateLimits.windowStartMs} = ${windowStartMs} THEN ${rateLimits.hitCount} + 1 ELSE 1 END`,
          updatedAt: updatedAtIso,
        },
      })
      .returning({ hitCount: rateLimits.hitCount });

    const hitCount = result[0]?.hitCount ?? 1;
    if (hitCount > config.limit) {
      return { allowed: false, remaining: 0, resetMs };
    }
    return {
      allowed: true,
      remaining: Math.max(config.limit - hitCount, 0),
      resetMs,
    };
  } catch (err) {
    // Safety fallback — prefer degraded rate limiting over throwing from auth routes.
    // Log loudly so regressions (e.g. schema drift, column-type overflow) surface.
    logger.error({ err, key }, 'rate-limit: DB check failed; falling back to in-memory limiter');
    return checkRateLimitMemory(key, config);
  }
}

/**
 * Reset rate limit for a key (e.g. after successful login).
 */
export async function resetRateLimit(key: string): Promise<void> {
  memoryFallbackStore.delete(key);
  try {
    await db.delete(rateLimits).where(eq(rateLimits.key, key));
  } catch (err) {
    logger.warn({ err, key }, 'rate-limit: DB reset failed; memory store cleared');
  }
}

/**
 * Clear entire rate limit store (for testing).
 */
export async function clearRateLimitStore(): Promise<void> {
  memoryFallbackStore.clear();
  try {
    await db.delete(rateLimits);
  } catch (err) {
    logger.warn({ err }, 'rate-limit: DB clear failed; memory store cleared');
  }
}

// ─── Preset Configurations ─────────────────────────────

const isDev = process.env.NODE_ENV === 'development';

export const RATE_LIMITS = {
  /** Auth endpoints: 5 per 15 min (production) / 1000 per 15 min (dev) */
  auth: { limit: isDev ? 1000 : 5, windowMs: 15 * 60 * 1000 },
  /** Session refresh: runs on every full page load, so it needs far more room than a login */
  sessionRefresh: { limit: isDev ? 1000 : 120, windowMs: 15 * 60 * 1000 },
  /** Current-password reauthentication: user-scoped to protect sensitive account changes */
  reauth: { limit: isDev ? 1000 : 5, windowMs: 15 * 60 * 1000 },
  /** Password reset: 3 per hour (production) / 50 per hour (dev) */
  passwordReset: { limit: isDev ? 50 : 3, windowMs: 60 * 60 * 1000 },
  /** General API: 100 per 15 min (production) / 1000 per 15 min (dev) */
  general: { limit: isDev ? 1000 : 100, windowMs: 15 * 60 * 1000 },
  /** Webhook test sends: per-user, tight — each call makes an outbound HTTP request */
  webhookTest: { limit: isDev ? 1000 : 10, windowMs: 15 * 60 * 1000 },
  /** Public analytics ingestion: browser page views, bounded separately from app APIs */
  analyticsTrack: { limit: isDev ? 20_000 : 5_000, windowMs: 15 * 60 * 1000 },
  /** Public consent writes: per-browser compliance choice, intentionally generous */
  consent: { limit: isDev ? 5000 : 10_000, windowMs: 15 * 60 * 1000 },
  /** CSP reports: unauthenticated browser telemetry, bounded separately from app APIs */
  cspReport: { limit: isDev ? 5000 : 120, windowMs: 60 * 1000 },
  /** Analytics export: 5 per hour / 50 per hour (dev) */
  analyticsExport: { limit: isDev ? 50 : 5, windowMs: 60 * 60 * 1000 },
  /** Billing endpoints: 30 per 15 min / 1000 in dev */
  billing: { limit: isDev ? 1000 : 30, windowMs: 15 * 60 * 1000 },
  /** Authenticated local upload byte reads: higher because media-heavy pages fetch many assets */
  uploadRead: { limit: isDev ? 5000 : 1000, windowMs: 15 * 60 * 1000 },
};

// ─── Middleware Helper ──────────────────────────────────

/**
 * Extract client IP from request headers.
 */
export function getClientIp(request: NextRequest): string {
  const isIpLike = (value: string): boolean => /^[\da-fA-F.:]+$/.test(value) && value.length <= 45;
  const hasCloudflareMarker = request.headers.has('cf-ray');
  const hasVercelMarker = request.headers.has('x-vercel-id');
  // Only set TRUST_PROXY_HEADERS when every request reaches Node through a
  // trusted edge/reverse proxy that strips or overwrites inbound forwarding
  // headers. Directly exposed servers must leave it unset; provider marker
  // headers can be spoofed if requests can reach Node directly.
  const trustProxyHeaders = process.env.TRUST_PROXY_HEADERS === 'true';

  // Trust provider-specific client-IP headers only when proxy trust is enabled
  // and the matching platform marker is present.
  if (trustProxyHeaders && hasCloudflareMarker) {
    const cfIp = request.headers.get('cf-connecting-ip')?.trim();
    if (cfIp && isIpLike(cfIp)) return cfIp;
  }

  if (trustProxyHeaders && hasVercelMarker) {
    const realIp = request.headers.get('x-real-ip')?.trim();
    if (realIp && isIpLike(realIp)) return realIp;
  }

  if (trustProxyHeaders) {
    const realIp = request.headers.get('x-real-ip')?.trim();
    if (realIp && isIpLike(realIp)) return realIp;
  }

  // Only trust x-forwarded-for when the deployment explicitly opts into proxy trust.
  if (trustProxyHeaders) {
    const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
    if (forwarded && isIpLike(forwarded)) {
      return forwarded;
    }
  }

  return 'unknown';
}

function getRequestPathname(request: NextRequest): string {
  return request.nextUrl?.pathname ?? new URL(request.url).pathname;
}

function rateLimitedResponse(config: RateLimitConfig, resetMs: number): NextResponse {
  const retryAfterSeconds = Math.ceil(resetMs / 1000);
  return NextResponse.json(
    {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please try again later.',
        retryAfter: retryAfterSeconds,
      },
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSeconds),
        'X-RateLimit-Limit': String(config.limit),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': String(Math.ceil((Date.now() + resetMs) / 1000)),
      },
    },
  );
}

/**
 * Subject-level limiter for public auth flows. Pair with request/IP limiting
 * so unauthenticated email/token endpoints cannot be bypassed by rotating
 * browser headers when no trusted proxy IP is available.
 */
export async function rateLimitSubjectResponse(
  subject: string,
  config: RateLimitConfig,
  keyPrefix = 'rl:subject',
): Promise<NextResponse | null> {
  const key = `${keyPrefix}:subject:${hashRateLimitSubject(subject)}`;
  const { allowed, resetMs } = await checkRateLimit(key, config);
  return allowed ? null : rateLimitedResponse(config, resetMs);
}

/**
 * User-scoped limiter for authenticated privacy/account routes. The key uses a
 * deterministic user-id hash so throttling remains stable without retaining raw
 * user identifiers in the rate-limit table after account erasure.
 */
export async function rateLimitUserResponse(
  userId: string,
  config: RateLimitConfig,
  keyPrefix = 'rl:user',
): Promise<NextResponse | null> {
  const key = `${keyPrefix}:user:${hashRateLimitUserId(userId)}`;
  const { allowed, resetMs } = await checkRateLimit(key, config);
  return allowed ? null : rateLimitedResponse(config, resetMs);
}

function getAnonymousBucket(request: NextRequest): string {
  const signals = [
    getRequestPathname(request),
    request.headers.get('user-agent') ?? '',
    request.headers.get('accept-language') ?? '',
    request.headers.get('accept') ?? '',
    request.headers.get('sec-ch-ua') ?? '',
    request.headers.get('sec-ch-ua-platform') ?? '',
  ]
    .map((value) => value.slice(0, 256))
    .join('\n');

  const fingerprint = createHash('sha256').update(signals).digest('hex').slice(0, 24);
  return `anonymous:${fingerprint}`;
}

/**
 * Rate limit middleware for route handlers.
 * Returns a 429 response if the limit is exceeded, or null if allowed.
 */
export async function rateLimitResponse(
  request: NextRequest,
  config: RateLimitConfig,
  keyPrefix = 'rl',
): Promise<NextResponse | null> {
  // When proxy headers are not trusted, Next.js route handlers do not expose a
  // socket remote address. Use a short non-PII browser-signal hash instead of a
  // single global `unknown:/path` bucket; otherwise one direct-to-Node client can
  // consume the shared auth bucket for every other developer tester.
  const ip = getClientIp(request);
  const bucket = ip === 'unknown'
    ? getAnonymousBucket(request)
    : ip;
  const key = `${keyPrefix}:${bucket}`;

  const { allowed, resetMs } = await checkRateLimit(key, config);

  if (!allowed) {
    return rateLimitedResponse(config, resetMs);
  }

  // Return null — caller should proceed. Headers can be added to the actual response.
  return null;
}
