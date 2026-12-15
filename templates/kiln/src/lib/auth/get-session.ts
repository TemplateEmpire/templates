import { NextRequest } from 'next/server';
import { createHash, randomUUID } from 'crypto';
import { verifyAccessToken, type AccessTokenPayload } from '@/lib/auth/jwt';
import { getRefreshTokenFromCookie } from '@/lib/auth/cookie';
import { validateRefreshToken } from '@/lib/auth/session';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

export interface SessionUser {
  userId: string;
  role: string;
  sessionId?: string;
  authMethod: 'access_token' | 'api_key' | 'refresh_cookie';
  apiKeyId?: string;
}

function getBearerToken(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  return authHeader.slice(7) || null;
}

function getApiKeyPrefixes(): string[] {
  return [
    SITE_CONFIG.apiKeys.prefix,
    ...(SITE_CONFIG.apiKeys.acceptedLegacyPrefixes ?? []),
  ];
}

function hasApiKeyPrefix(token: string): boolean {
  return getApiKeyPrefixes().some((prefix) => token.startsWith(prefix));
}

/**
 * Extract and verify the Bearer token from a request.
 * Supports both JWT access tokens and API keys using SITE_CONFIG.apiKeys.
 * Returns the decoded user context or null if unauthenticated.
 */
export async function getSession(request: NextRequest): Promise<SessionUser | null> {
  const token = getBearerToken(request);
  if (!token) {
    return null;
  }

  // API key authentication
  if (hasApiKeyPrefix(token)) {
    return verifyApiKey(token, request);
  }

  // JWT authentication
  try {
    const payload: AccessTokenPayload = await verifyAccessToken(token);
    return getActiveUserSession(payload.userId, payload.sessionId);
  } catch (error) {
    logger.debug({ err: error }, 'JWT verification failed');
    return null;
  }
}

/**
 * Browser EventSource cannot attach Authorization headers, so authenticated
 * SSE GET routes need a cookie-aware lookup. Accept access-token Bearer
 * credentials or the httpOnly refresh cookie, but never accept API keys or
 * let API-key Bearer credentials fall through to cookie auth.
 */
export async function getBrowserStreamSession(request: NextRequest): Promise<SessionUser | null> {
  const bearerToken = getBearerToken(request);
  if (bearerToken) {
    if (hasApiKeyPrefix(bearerToken)) return null;

    const bearerSession = await getSession(request);
    if (bearerSession?.authMethod === 'access_token') return bearerSession;
  }

  const refreshToken = getRefreshTokenFromCookie(request);
  if (!refreshToken || refreshToken.length > 512) return null;

  try {
    const session = await validateRefreshToken(refreshToken);
    return session ? { ...session, authMethod: 'refresh_cookie' } : null;
  } catch (error) {
    logger.debug({ err: error }, 'Refresh-cookie stream session lookup failed');
    return null;
  }
}
async function getActiveUserSession(
  userId: string,
  sessionId: string,
): Promise<SessionUser | null> {
  try {
    const { db } = await import('@/lib/db');
    const { sessions, users } = await import('@/lib/db/schema');
    const { eq, isNull, and, gt } = await import('drizzle-orm');

    const [activeSession] = await db
      .select({ id: sessions.id })
      .from(sessions)
      .where(and(
        eq(sessions.id, sessionId),
        eq(sessions.userId, userId),
        gt(sessions.expiresAt, new Date().toISOString()),
      ))
      .limit(1);

    if (!activeSession) {
      logger.debug({ userId, sessionId }, 'Session rejected: backing refresh session missing or expired');
      return null;
    }

    const [user] = await db
      .select({ id: users.id, role: users.role, emailVerified: users.emailVerified })
      .from(users)
      .where(and(eq(users.id, userId), isNull(users.deletedAt)))
      .limit(1);

    if (!user) {
      logger.debug({ userId }, 'Session rejected: user missing or soft-deleted');
      return null;
    }
    if (SITE_CONFIG.auth.allowEmailVerification && !user.emailVerified) {
      logger.debug({ userId }, 'Session rejected: email not verified');
      return null;
    }

    const sessionUser: SessionUser = {
      userId: user.id,
      role: user.role,
      sessionId,
      authMethod: 'access_token',
    };

    return sessionUser;
  } catch (error) {
    logger.error({ err: error, userId }, 'Session user lookup failed');
    return null;
  }
}

/**
 * Verify an API key by hashing it and looking up in the database.
 */
async function verifyApiKey(key: string, request: NextRequest): Promise<SessionUser | null> {
  try {
    const keyHash = createHash('sha256').update(key).digest('hex');

    // Dynamic import to avoid circular deps
    const { db } = await import('@/lib/db');
    const { analyticsEvents, apiKeys, users } = await import('@/lib/db/schema');
    const { getBillingEntitlements } = await import('@/lib/billing/billing-entitlements');
    const { eq, and, isNull, sql, count } = await import('drizzle-orm');

    const [result] = await db
      .select({
        keyId: apiKeys.id,
        userId: apiKeys.userId,
        role: users.role,
      })
      .from(apiKeys)
      .innerJoin(users, eq(apiKeys.userId, users.id))
      .where(and(
        eq(apiKeys.keyHash, keyHash),
        isNull(apiKeys.revokedAt),
        isNull(users.deletedAt),
      ))
      .limit(1);

    if (!result) {
      logger.debug('API key verification failed: key not found or revoked');
      return null;
    }

    try {
      const now = new Date().toISOString();
      const allowed = await db.transaction(async (tx) => {
        await tx.execute(sql`SELECT id FROM users WHERE id = ${result.userId} FOR UPDATE`);

        const { limits } = await getBillingEntitlements(result.userId, tx);
        const apiCallsLimit = limits.apiCallsPerMonth;
        const monthStart = new Date();
        monthStart.setUTCDate(1);
        monthStart.setUTCHours(0, 0, 0, 0);
        const [usage] = await tx
          .select({ count: count() })
          .from(analyticsEvents)
          .where(
            and(
              eq(analyticsEvents.userId, result.userId),
              eq(analyticsEvents.eventType, 'api_request'),
              sql`${analyticsEvents.createdAt} >= ${monthStart.toISOString()}`,
            ),
          )
          .limit(1);

        if ((usage?.count ?? 0) >= apiCallsLimit) {
          logger.warn({ userId: result.userId, apiCallsLimit }, 'API key plan limit reached');
          return false;
        }

        await tx.update(apiKeys)
          .set({ lastUsedAt: now })
          .where(eq(apiKeys.keyHash, keyHash));
        await tx.insert(analyticsEvents).values({
          id: randomUUID(),
          userId: result.userId,
          eventType: 'api_request',
          pagePath: request.nextUrl.pathname,
          source: 'api_key',
          sessionId: result.keyId,
          createdAt: now,
        });
        return true;
      });
      if (!allowed) return null;
    } catch (err) {
      logger.error({ err, keyId: result.keyId }, 'Failed to record API key usage');
      return null;
    }

    return {
      userId: result.userId,
      role: result.role,
      authMethod: 'api_key',
      apiKeyId: result.keyId,
    };
  } catch (error) {
    logger.error({ err: error }, 'API key verification error');
    return null;
  }
}

/**
 * Same as getSession but throws UnauthorizedError if no browser/user session.
 * API-key Bearer credentials are rejected without verification so long-lived
 * machine credentials cannot satisfy account/session-owned route handlers.
 */
export async function requireSession(request: NextRequest): Promise<SessionUser> {
  const bearerToken = getBearerToken(request);
  if (bearerToken && hasApiKeyPrefix(bearerToken)) {
    const { UnauthorizedError } = await import('@/lib/errors');
    throw new UnauthorizedError('Authentication required');
  }

  const session = await getSession(request);
  if (!session || session.authMethod === 'api_key') {
    // Import dynamically to avoid circular deps at module load
    const { UnauthorizedError } = await import('@/lib/errors');
    throw new UnauthorizedError('Authentication required');
  }
  return session;
}

/**
 * Machine-capable bearer routes can explicitly accept either a short-lived
 * access token or an API key. Do not use this for browser account/settings
 * surfaces; those should call requireSession() so API keys cannot mutate the
 * human user's session-owned account state.
 */
export async function requireBearerSession(request: NextRequest): Promise<SessionUser> {
  const session = await getSession(request);
  if (!session) {
    const { UnauthorizedError } = await import('@/lib/errors');
    throw new UnauthorizedError('Authentication required');
  }
  return session;
}

/**
 * Machine-facing routes must opt into API-key authentication explicitly.
 * Keeping API keys out of requireSession() prevents long-lived integration
 * credentials from acting like full browser sessions on account, profile, and
 * deletion endpoints.
 */
export async function requireApiKeySession(request: NextRequest): Promise<SessionUser> {
  const session = await getSession(request);
  if (!session || session.authMethod !== 'api_key') {
    const { UnauthorizedError } = await import('@/lib/errors');
    throw new UnauthorizedError('API key authentication required');
  }
  return session;
}

/**
 * Same as requireSession but also requires the user to have the 'admin' role.
 * Use in admin-only route handlers (dashboard, analytics, audit log).
 */
export async function requireAdmin(request: NextRequest): Promise<SessionUser> {
  const session = await requireSession(request);
  if (session.role !== 'admin') {
    const { ForbiddenError } = await import('@/lib/errors');
    throw new ForbiddenError('Admin access required');
  }
  return session;
}
