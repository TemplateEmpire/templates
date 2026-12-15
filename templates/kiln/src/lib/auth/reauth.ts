import { and, eq, isNull } from 'drizzle-orm';
import { db } from '@/lib/db';
import { sessions, users } from '@/lib/db/schema';
import { AppError } from '@/lib/errors';
import { verifyPassword } from '@/lib/auth/hash';
import { checkRateLimit, RATE_LIMITS, resetRateLimit } from '@/lib/rate-limit';
import { hashRateLimitUserId } from '@/lib/rate-limit-keys';

export const PASSWORDLESS_REAUTH_WINDOW_MS = 10 * 60 * 1000;

export async function assertFreshInteractiveSession(input: {
  userId: string;
  sessionId?: string;
  message: string;
}): Promise<void> {
  if (!input.sessionId) {
    throw new AppError('REAUTH_REQUIRED', input.message, 403);
  }

  const [sessionRecord] = await db
    .select({
      authenticatedAt: sessions.authenticatedAt,
      createdAt: sessions.createdAt,
    })
    .from(sessions)
    .where(and(eq(sessions.id, input.sessionId), eq(sessions.userId, input.userId)))
    .limit(1);

  const authenticatedAt = sessionRecord?.authenticatedAt ?? sessionRecord?.createdAt;
  const authenticatedAtMs = authenticatedAt ? new Date(authenticatedAt).getTime() : 0;
  if (!authenticatedAtMs || Date.now() - authenticatedAtMs > PASSWORDLESS_REAUTH_WINDOW_MS) {
    throw new AppError('REAUTH_REQUIRED', input.message, 403);
  }
}

export async function assertCurrentPassword(input: {
  userId: string;
  password: string;
  passwordHash: string;
  message?: string;
}): Promise<void> {
  const key = `reauth:user:${hashRateLimitUserId(input.userId)}`;
  const { allowed, resetMs } = await checkRateLimit(key, RATE_LIMITS.reauth);
  if (!allowed) {
    const retryAfter = Math.ceil(resetMs / 1000);
    throw new AppError(
      'REAUTH_RATE_LIMITED',
      `Too many reauthentication attempts. Try again in ${retryAfter}s.`,
      429,
    );
  }

  const passwordValid = await verifyPassword(input.password, input.passwordHash);
  if (!passwordValid) {
    throw new AppError(
      'INVALID_PASSWORD',
      input.message ?? 'Current password is incorrect',
      401,
    );
  }

  await resetRateLimit(key);
}

/**
 * Step-up reauthentication for sensitive account mutations (account deletion,
 * unlinking an OAuth provider, etc.). Password-backed accounts must supply the
 * current password; passwordless (OAuth-only) accounts fall back to a recent
 * interactive session. Throws an AppError the route surfaces to the client.
 */
export async function assertReauthenticated(input: {
  userId: string;
  sessionId?: string;
  password?: string;
  passwordRequiredMessage: string;
  freshSessionMessage: string;
}): Promise<void> {
  const [account] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(and(eq(users.id, input.userId), isNull(users.deletedAt)))
    .limit(1);

  if (!account) {
    throw new AppError('NOT_FOUND', 'Account not found', 404);
  }

  if (account.passwordHash) {
    if (!input.password) {
      throw new AppError('REAUTH_REQUIRED', input.passwordRequiredMessage, 403);
    }
    await assertCurrentPassword({
      userId: input.userId,
      password: input.password,
      passwordHash: account.passwordHash,
    });
    return;
  }

  await assertFreshInteractiveSession({
    userId: input.userId,
    sessionId: input.sessionId,
    message: input.freshSessionMessage,
  });
}
