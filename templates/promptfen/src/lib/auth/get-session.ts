import { NextRequest } from 'next/server';
import { createHash } from 'crypto';
import { verifyAccessToken, type AccessTokenPayload } from '@/lib/auth/jwt';
import { getRefreshTokenFromCookie } from '@/lib/auth/cookie';
import { validateRefreshToken } from '@/lib/auth/session';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

export type SessionAuthMethod = 'access_token' | 'api_key' | 'refresh_cookie';

export interface SessionUser {
  userId: string;
  role: string;
  authMethod: SessionAuthMethod;
  sessionId?: string;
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
    return verifyApiKey(token);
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
    const refreshSession = await validateRefreshToken(refreshToken);
    if (!refreshSession) return null;

    return {
      ...refreshSession,
      authMethod: 'refresh_cookie',
    };
  } catch (error) {
    logger.debug({ err: error }, 'Refresh-cookie stream session lookup failed');
    return null;
  }
}
/**
 * Access tokens issued before sessionId claims are allowed to age out by
 * TTL. New tokens carry sessionId and are checked against the sessions table
 * so current-session logout/revocation takes effect for fresh requests.
 */
async function getActiveUserSession(
  userId: string,
  sessionId?: string,
): Promise<SessionUser | null> {
  try {
    const { db } = await import('@/lib/db');
    const { sessions, users } = await import('@/lib/db/schema');
    const { eq, isNull, and, gt } = await import('drizzle-orm');

    if (sessionId) {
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
    }

    const [user] = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(and(eq(users.id, userId), isNull(users.deletedAt)))
      .limit(1);

    if (!user) {
      logger.debug({ userId }, 'Session rejected: user missing or soft-deleted');
      return null;
    }

    const sessionUser: SessionUser = {
      userId: user.id,
      role: user.role,
      authMethod: 'access_token',
    };
    if (sessionId) {
      sessionUser.sessionId = sessionId;
    }

    return sessionUser;
  } catch (error) {
    logger.error({ err: error, userId }, 'Session user lookup failed');
    return null;
  }
}

/**
 * Verify an API key by hashing it and looking up in the database.
 */
async function verifyApiKey(key: string): Promise<SessionUser | null> {
  try {
    const keyHash = createHash('sha256').update(key).digest('hex');

    // Dynamic import to avoid circular deps
    const { db } = await import('@/lib/db');
    const { apiKeys, users } = await import('@/lib/db/schema');
    const { eq, and, isNull } = await import('drizzle-orm');

    const [result] = await db
      .select({
        apiKeyId: apiKeys.id,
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

    // Update lastUsedAt - separate try/catch so failures don't deny auth
    try {
      await db.update(apiKeys)
        .set({ lastUsedAt: new Date().toISOString() })
        .where(eq(apiKeys.keyHash, keyHash));
    } catch (err) {
      logger.warn({ err }, 'Failed to update API key lastUsedAt');
    }

    return {
      userId: result.userId,
      role: result.role,
      authMethod: 'api_key',
      apiKeyId: result.apiKeyId,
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
 * Require a browser session backed by a verified email address. Use this for
 * cost-bearing or abuse-prone user actions such as AI generation.
 */
export async function requireVerifiedSession(request: NextRequest): Promise<SessionUser> {
  const session = await requireSession(request);
  const { db } = await import('@/lib/db');
  const { users } = await import('@/lib/db/schema');
  const { and, eq, isNull } = await import('drizzle-orm');

  const [user] = await db
    .select({ emailVerified: users.emailVerified })
    .from(users)
    .where(and(eq(users.id, session.userId), isNull(users.deletedAt)))
    .limit(1);

  if (!user?.emailVerified) {
    const { ForbiddenError } = await import('@/lib/errors');
    throw new ForbiddenError('Email verification required');
  }
  return session;
}

/**
 * Require a Bearer access token or API key. Use only on endpoints explicitly
 * documented for machine access.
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
 * Require an API key Bearer credential. Browser sessions and JWTs are rejected.
 */
export async function requireApiKeySession(request: NextRequest): Promise<SessionUser> {
  const session = await getSession(request);
  if (!session || session.authMethod !== 'api_key') {
    const { UnauthorizedError } = await import('@/lib/errors');
    throw new UnauthorizedError('API key required');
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
