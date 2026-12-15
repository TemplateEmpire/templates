import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/db';
import { sessions, users } from '@/lib/db/schema';
import { and, eq, isNull } from 'drizzle-orm';
import { generateToken, hashToken } from './hash';
import { signAccessToken } from './jwt';
import { UnauthorizedError, AppError } from '@/lib/errors';
import { parseDurationMs } from '@/lib/duration';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

const refreshTokenTtlMs = parseDurationMs(process.env.JWT_REFRESH_TOKEN_EXPIRY || '7d');

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export async function createSession(
  user: { id: string; role: string },
  meta: { userAgent?: string; ipAddress?: string },
): Promise<TokenPair> {
  const sessionId = uuidv4();
  const refreshTokenRaw = generateToken();
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + refreshTokenTtlMs).toISOString();

  // Generate access token first. If signing fails no session row is created.
  const accessToken = await signAccessToken({
    userId: user.id,
    role: user.role,
    sessionId,
  });

  try {
    const [inserted] = await db
      .insert(sessions)
      .values({
        id: sessionId,
        userId: user.id,
        tokenHash: hashToken(refreshTokenRaw),
        userAgent: meta.userAgent ?? null,
        ipAddress: meta.ipAddress ?? null,
        expiresAt,
        authenticatedAt: now,
        createdAt: now,
      })
      .returning({ id: sessions.id });

    if (!inserted) {
      throw new AppError('SESSION_CREATE_FAILED', 'Failed to create session', 500);
    }
  } catch (err) {
    if (err instanceof AppError) throw err;
    logger.error({ err, userId: user.id }, 'Failed to create session');
    throw new AppError('SESSION_CREATE_FAILED', 'Failed to create session', 500);
  }

  // Refresh token is opaque: client stores it, server verifies the hash.
  return { accessToken, refreshToken: refreshTokenRaw };
}

export async function revokeSession(sessionId: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.id, sessionId));
}

export async function revokeRefreshToken(refreshTokenRaw: string): Promise<boolean> {
  const tokenHash = hashToken(refreshTokenRaw);
  const deleted = await db
    .delete(sessions)
    .where(eq(sessions.tokenHash, tokenHash))
    .returning({ id: sessions.id });
  return deleted.length > 0;
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

/** Validate a refresh token without rotating it. Returns user info or null. */
export async function validateRefreshToken(
  refreshTokenRaw: string,
): Promise<{ userId: string; role: string; sessionId: string } | null> {
  const tokenHash = hashToken(refreshTokenRaw);

  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.tokenHash, tokenHash))
    .limit(1);

  if (!session || new Date(session.expiresAt) < new Date()) {
    return null;
  }

  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, session.userId), isNull(users.deletedAt)))
    .limit(1);

  if (!user) {
    return null;
  }
  if (SITE_CONFIG.auth.allowEmailVerification && !user.emailVerified) {
    return null;
  }

  return { userId: user.id, role: user.role, sessionId: session.id };
}

export async function refreshSession(
  refreshTokenRaw: string,
  meta: { userAgent?: string; ipAddress?: string } = {},
): Promise<TokenPair> {
  const tokenHash = hashToken(refreshTokenRaw);

  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.tokenHash, tokenHash))
    .limit(1);

  if (!session || new Date(session.expiresAt) < new Date()) {
    throw new UnauthorizedError('Session expired');
  }

  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, session.userId), isNull(users.deletedAt)))
    .limit(1);

  if (!user) {
    throw new UnauthorizedError('User not found');
  }
  if (SITE_CONFIG.auth.allowEmailVerification && !user.emailVerified) {
    throw new UnauthorizedError('Verify your email before signing in');
  }

  const newSessionId = uuidv4();
  const newRefreshTokenRaw = generateToken();
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + refreshTokenTtlMs).toISOString();

  // Sign the access token first. If signing fails, no session changes are committed.
  const accessToken = await signAccessToken({
    userId: user.id,
    role: user.role,
    sessionId: newSessionId,
  });

  // Rotate: delete old session, create new one atomically.
  await db.transaction(async (tx) => {
    const deleted = await tx
      .delete(sessions)
      .where(eq(sessions.id, session.id))
      .returning({ id: sessions.id });

    if (deleted.length === 0) {
      throw new UnauthorizedError('Session already consumed');
    }

    await tx.insert(sessions).values({
      id: newSessionId,
      userId: user.id,
      tokenHash: hashToken(newRefreshTokenRaw),
      // Refresh meta from the rotating request when supplied so audit logs
      // reflect the active client; fall back to the prior session row.
      userAgent: meta.userAgent ?? session.userAgent,
      ipAddress: meta.ipAddress ?? session.ipAddress,
      expiresAt,
      authenticatedAt: session.authenticatedAt ?? session.createdAt,
      createdAt: now,
    });
  });

  return { accessToken, refreshToken: newRefreshTokenRaw };
}
