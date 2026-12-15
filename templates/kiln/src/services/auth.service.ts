import { v4 as uuidv4 } from 'uuid';
import { and, eq, isNull, sql } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { users, emailVerifications } from '@/lib/db/schema';
import { hashPassword, verifyPassword, generateToken, hashToken } from '@/lib/auth/hash';
import { createSession, type TokenPair } from '@/lib/auth/session';
import { sendEmail, verificationEmail } from '@/lib/email';
import { AccountLockedError, UnauthorizedError } from '@/lib/errors';
import { logAction } from '@/services/audit.service';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';
import type { RegisterInput, LoginInput } from '@/validators/auth.schema';

// Pre-computed valid bcrypt hash for timing-attack mitigation.
// bcrypt.compareSync always runs the full algorithm against this hash,
// ensuring non-existent user lookups take the same time as real ones.
const DUMMY_HASH = bcrypt.hashSync('__dummy_value_never_matches__', 12);

// Account lockout thresholds. After LOCKOUT_THRESHOLD consecutive failures,
// the account is locked for LOCKOUT_DURATION_MS.
const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const PG_UNIQUE_VIOLATION = '23505';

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

export type RegisterResult = {
  user: AuthResult['user'];
  accessToken?: string;
  refreshToken?: string;
  requiresEmailVerification: boolean;
  /**
   * Whether a NEW account was created. `false` means the email was already
   * registered — the response is deliberately indistinguishable from a fresh
   * sign-up (anti-enumeration), and the route uses this flag to skip the
   * audit log + session it would otherwise create. Never serialised to the
   * client.
   */
  created: boolean;
};

export async function register(
  input: RegisterInput,
  meta: { userAgent?: string; ipAddress?: string } = {},
): Promise<RegisterResult> {
  const id = uuidv4();
  const now = new Date().toISOString();
  const passwordHash = await hashPassword(input.password);
  const requiresEmailVerification = SITE_CONFIG.auth.allowEmailVerification;

  // Anti-enumeration: a duplicate email must not surface a distinct signal
  // (no EMAIL_EXISTS error, no different status/shape). It returns the same
  // generic verification-gated response a fresh sign-up would (mirrors the
  // forgot-password flow). With email verification enabled — the shipped
  // default — this is fully indistinguishable from a real registration. The
  // throwaway `id` is never persisted and `created: false` tells the route to
  // skip the FK-bound audit row and the session.
  const duplicateResponse = (): RegisterResult => ({
    user: {
      id,
      email: input.email,
      name: input.name,
      role: 'user',
      emailVerified: false,
      createdAt: now,
    },
    requiresEmailVerification: true,
    created: false,
  });

  // Atomic: check uniqueness + insert user + create verification token
  const verifyToken = generateToken();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24h

  try {
    const created = await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.email, input.email), isNull(users.deletedAt)))
        .limit(1);

      if (existing) {
        return false;
      }

      await tx.insert(users).values({
        id,
        email: input.email,
        emailVerified: !requiresEmailVerification,
        passwordHash,
        name: input.name,
        role: 'user',
        createdAt: now,
        updatedAt: now,
      });

      if (requiresEmailVerification) {
        await tx.insert(emailVerifications).values({
          id: uuidv4(),
          userId: id,
          tokenHash: hashToken(verifyToken),
          expiresAt,
          createdAt: now,
        });
      }
      return true;
    });

    if (!created) {
      return duplicateResponse();
    }
  } catch (error) {
    // Race: a concurrent registration won the unique constraint. Same
    // enumeration-safe response as the pre-check duplicate path.
    if (isUniqueConstraintViolation(error)) {
      return duplicateResponse();
    }
    throw error;
  }

  if (requiresEmailVerification) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const verifyUrl = `${appUrl}/verify-email?token=${verifyToken}`;
    // Fire-and-forget — do not block the registration response on SMTP latency.
    void sendEmail({ to: input.email, ...verificationEmail(verifyUrl) }).catch((err) => {
      logger.error({ err }, 'Failed to send verification email on register');
    });
  }

  const tokens = requiresEmailVerification
    ? undefined
    : await createSession({ id, role: 'user' }, meta);

  return {
    user: {
      id,
      email: input.email,
      name: input.name,
      role: 'user',
      emailVerified: !requiresEmailVerification,
      createdAt: now,
    },
    requiresEmailVerification,
    created: true,
    ...(tokens ?? {}),
  };
}

export async function login(
  input: LoginInput,
  meta: { userAgent?: string; ipAddress?: string } = {},
): Promise<AuthResult> {
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.email, input.email), isNull(users.deletedAt)))
    .limit(1);

  // Account lockout: reject BEFORE running bcrypt to short-circuit cheap-password
  // floods. Also run a DUMMY_HASH compare on the reject path to keep the timing
  // profile consistent with the normal login path.
  if (user?.lockedUntil) {
    const lockedUntilMs = new Date(user.lockedUntil).getTime();
    const nowMs = Date.now();
    if (lockedUntilMs > nowMs) {
      await verifyPassword(input.password, DUMMY_HASH); // preserve timing
      const retryAfter = Math.ceil((lockedUntilMs - nowMs) / 1000);
      logger.warn({ userId: user.id, retryAfter }, 'login rejected: account locked');
      throw new AccountLockedError(retryAfter);
    }
  }

  // Constant-time: always run bcrypt even if user not found (prevents timing attacks)
  const valid = await verifyPassword(input.password, user?.passwordHash || DUMMY_HASH);

  if (!valid || !user || !user.passwordHash) {
    // Only track failures against real accounts. Unknown-email probes are
    // already limited by the per-IP rate limiter.
    let attemptCount = (user?.failedLoginCount ?? 0) + 1;
    if (user) {
      const updated = await recordFailedLogin(user.id);
      attemptCount = updated.failedLoginCount;
      const shouldLock =
        Boolean(updated.lockedUntil) &&
        updated.failedLoginCount >= LOCKOUT_THRESHOLD &&
        new Date(updated.lockedUntil!).getTime() > Date.now();
      if (shouldLock) {
        logger.warn(
          { userId: user.id, threshold: LOCKOUT_THRESHOLD },
          'account locked after too many failed login attempts',
        );
      }
    }
    await logAction({
      userId: user?.id ?? null,
      action: 'user.login_failed',
      ipAddress: meta.ipAddress ?? null,
      userAgent: meta.userAgent ?? null,
      details: { attemptCount },
    });
    throw new UnauthorizedError('Invalid credentials');
  }

  if (SITE_CONFIG.auth.allowEmailVerification && !user.emailVerified) {
    throw new UnauthorizedError('Verify your email before signing in');
  }

  // Successful login — reset failure counter + lockout state.
  if ((user.failedLoginCount ?? 0) > 0 || user.lockedUntil) {
    const now = new Date().toISOString();
    await db
      .update(users)
      .set({ failedLoginCount: 0, lockedUntil: null, updatedAt: now })
      .where(and(eq(users.id, user.id), isNull(users.deletedAt)));
  }

  const tokens = await createSession({ id: user.id, role: user.role }, meta);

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

async function recordFailedLogin(userId: string): Promise<{ failedLoginCount: number; lockedUntil: string | null }> {
  const now = new Date().toISOString();
  const lockUntil = new Date(Date.now() + LOCKOUT_DURATION_MS).toISOString();
  const [updated] = await db
    .update(users)
    .set({
      failedLoginCount: sql<number>`${users.failedLoginCount} + 1`,
      lockedUntil: sql<string | null>`CASE WHEN ${users.failedLoginCount} + 1 >= ${LOCKOUT_THRESHOLD} THEN ${lockUntil} ELSE ${users.lockedUntil} END`,
      updatedAt: now,
    })
    .where(and(eq(users.id, userId), isNull(users.deletedAt)))
    .returning({
      failedLoginCount: users.failedLoginCount,
      lockedUntil: users.lockedUntil,
    });

  return updated ?? { failedLoginCount: 0, lockedUntil: null };
}

function isUniqueConstraintViolation(error: unknown): boolean {
  let current: unknown = error;
  while (current && typeof current === 'object') {
    const err = current as { code?: unknown; cause?: unknown };
    if (err.code === PG_UNIQUE_VIOLATION) return true;
    current = err.cause;
  }
  return false;
}
