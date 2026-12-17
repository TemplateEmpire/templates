import { NextRequest } from 'next/server';
import { createHash } from 'crypto';
import { verifyAccessToken, type AccessTokenPayload } from '@/lib/auth/jwt';
import { getRefreshTokenFromCookie } from '@/lib/auth/cookie';
import { validateRefreshToken } from '@/lib/auth/session';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

export interface SessionUser {
  userId: string;
  role: string;
  emailVerified: boolean;
  sessionId?: string;
  authMethod: 'access_token' | 'api_key' | 'refresh_cookie';
  apiKeyId?: string;
}

function getBearerToken(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7);
  return token || null;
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
 * SSE GET routes need a cookie-aware lookup. Keep this out of mutating API
 * routes; those should continue to require bearer tokens via getSession().
 * API-key-looking bearer tokens are rejected before getSession() so they do
 * not update usage metadata or fall back to a browser refresh cookie.
 */
export async function getBrowserStreamSession(request: NextRequest): Promise<SessionUser | null> {
  const token = getBearerToken(request);
  if (token && hasApiKeyPrefix(token)) return null;

  const bearerSession = await getSession(request);
  if (bearerSession?.authMethod === 'access_token') return bearerSession;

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
      .select({ id: users.id, role: users.role, emailVerified: users.emailVerified })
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
      emailVerified: user.emailVerified,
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
        keyId: apiKeys.id,
        userId: apiKeys.userId,
        role: users.role,
        emailVerified: users.emailVerified,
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
      emailVerified: result.emailVerified,
      authMethod: 'api_key',
      apiKeyId: result.keyId,
    };
  } catch (error) {
    logger.error({ err: error }, 'API key verification error');
    return null;
  }
}

/**
 * Same as getSession but throws UnauthorizedError if no valid session.
 * Use in protected browser/account route handlers. API-key-looking bearer
 * tokens are rejected before getSession() to avoid recording key usage.
 */
export async function requireSession(request: NextRequest): Promise<SessionUser> {
  const token = getBearerToken(request);
  if (token && hasApiKeyPrefix(token)) {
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
 * access token or an API key. Browser account/settings routes must keep using
 * requireSession() so long-lived API keys cannot mutate account state.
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
 * Same as requireSession but also requires the user's email to be verified.
 * Use on endpoints that create user-visible content (posts, comments, follows,
 * reports, profile updates) to block unverified-account abuse on Social templates.
 */
export async function requireVerifiedSession(request: NextRequest): Promise<SessionUser> {
  const session = await requireSession(request);
  if (!session.emailVerified) {
    const { ForbiddenError } = await import('@/lib/errors');
    throw new ForbiddenError('Email verification required. Check your inbox or resend the verification email.');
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
