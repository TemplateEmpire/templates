import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { verifyPassword } from '@/lib/auth/hash';
import { createSession, type TokenPair } from '@/lib/auth/session';
import { AccountLockedError, UnauthorizedError } from '@/lib/errors';
import { logAction } from '@/services/audit.service';
import { logger } from '@/lib/logger';
import type { LoginInput } from '@/validators/auth.schema';

// Pre-computed valid bcrypt hash for timing-attack mitigation.
const DUMMY_HASH = bcrypt.hashSync('__dummy_value_never_matches__', 12);

const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

export interface AuthResult extends TokenPair {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    emailVerified: boolean;
    createdAt: string;
  };
}

export async function login(
  input: LoginInput,
  meta: { userAgent?: string; ipAddress?: string } = {},
): Promise<AuthResult> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, input.email))
    .limit(1);

  if (user?.status === 'suspended') {
    await verifyPassword(input.password, DUMMY_HASH);
    logger.warn(
      { userId: user.id, email: user.email },
      'login rejected because account is suspended',
    );
    throw new UnauthorizedError('Account suspended. Contact your administrator.');
  }

  if (user?.lockedUntil) {
    const lockedUntilMs = new Date(user.lockedUntil).getTime();
    const nowMs = Date.now();
    if (lockedUntilMs > nowMs) {
      await verifyPassword(input.password, DUMMY_HASH);
      const retryAfter = Math.ceil((lockedUntilMs - nowMs) / 1000);
      logger.warn(
        { userId: user.id, email: user.email, retryAfter },
        'login rejected because account is locked',
      );
      throw new AccountLockedError(retryAfter);
    }
  }

  const valid = await verifyPassword(input.password, user?.passwordHash || DUMMY_HASH);

  if (!valid || !user || !user.passwordHash) {
    if (user) {
      const newCount = (user.failedLoginCount ?? 0) + 1;
      const shouldLock = newCount >= LOCKOUT_THRESHOLD;
      const now = new Date().toISOString();
      const lockedUntil = shouldLock
        ? new Date(Date.now() + LOCKOUT_DURATION_MS).toISOString()
        : user.lockedUntil;
      await db
        .update(users)
        .set({ failedLoginCount: newCount, lockedUntil, updatedAt: now })
        .where(eq(users.id, user.id));
      if (shouldLock) {
        logger.warn(
          { userId: user.id, email: user.email, threshold: LOCKOUT_THRESHOLD },
          'account locked after too many failed login attempts',
        );
      }
    }

    await logAction({
      userId: user?.id ?? null,
      action: 'user.login_failed',
      ipAddress: meta.ipAddress ?? null,
      userAgent: meta.userAgent ?? null,
      details: { attemptCount: (user?.failedLoginCount ?? 0) + 1 },
    });
    throw new UnauthorizedError('Invalid credentials');
  }

  if ((user.failedLoginCount ?? 0) > 0 || user.lockedUntil) {
    const now = new Date().toISOString();
    await db
      .update(users)
      .set({ failedLoginCount: 0, lockedUntil: null, updatedAt: now })
      .where(eq(users.id, user.id));
  }

  const tokens = await createSession(
    { id: user.id, role: user.role },
    meta,
  );

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    },
    ...tokens,
  };
}
