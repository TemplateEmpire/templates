import { v4 as uuidv4 } from 'uuid';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { users, emailVerifications } from '@/lib/db/schema';
import { hashPassword, verifyPassword, generateToken, hashToken } from '@/lib/auth/hash';
import { createSession, type TokenPair } from '@/lib/auth/session';
import { sendEmail, verificationEmail, welcomeEmail } from '@/lib/email';
import { AccountLockedError, ConflictError, UnauthorizedError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { logAction } from '@/services/audit.service';
import type { RegisterInput, LoginInput } from '@/validators/auth.schema';

// Pre-computed valid bcrypt hash for timing-attack mitigation.
// bcrypt.compareSync always runs the full algorithm against this hash,
// ensuring non-existent user lookups take the same time as real ones.
const DUMMY_HASH = bcrypt.hashSync('__dummy_value_never_matches__', 12);

// Account lockout thresholds. After LOCKOUT_THRESHOLD consecutive failures,
// the account is locked for LOCKOUT_DURATION_MS.
const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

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

export async function register(
  input: RegisterInput,
  meta: { userAgent?: string; ipAddress?: string } = {},
): Promise<AuthResult> {
  const id = uuidv4();
  const now = new Date().toISOString();
  const passwordHash = await hashPassword(input.password);

  // Atomic: check uniqueness + insert user + create verification token
  const verifyToken = generateToken();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24h

  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, input.email))
      .limit(1);

    if (existing) {
      throw new ConflictError('EMAIL_EXISTS', 'Email already registered');
    }

    await tx.insert(users)
      .values({
        id,
        email: input.email,
        emailVerified: false,
        passwordHash,
        name: input.name,
        role: 'user',
        createdAt: now,
        updatedAt: now,
      });

    await tx.insert(emailVerifications)
      .values({
        id: uuidv4(),
        userId: id,
        tokenHash: hashToken(verifyToken),
        expiresAt,
        createdAt: now,
      });
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const verifyUrl = `${appUrl}/verify-email?token=${verifyToken}`;
  // Fire-and-forget — do not block the registration response on SMTP latency.
  // Errors logged; the user can re-trigger verification from the UI if it never arrives.
  void Promise.all([
    sendEmail({ to: input.email, ...verificationEmail(verifyUrl) }),
    sendEmail({ to: input.email, ...welcomeEmail(input.name) }),
  ]).catch((err) => {
    logger.error({ err, to: input.email }, 'Failed to send register emails');
  });

  const tokens = await createSession(
    { id, role: 'user', emailVerified: false },
    meta,
  );

  return {
    user: {
      id,
      email: input.email,
      name: input.name,
      role: 'user',
      emailVerified: false,
      createdAt: now,
    },
    ...tokens,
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

  // Account lockout: reject BEFORE running bcrypt to short-circuit cheap-password
  // floods. Also run a DUMMY_HASH compare on the reject path to keep the timing
  // profile consistent with the normal login path.
  if (user?.lockedUntil) {
    const lockedUntilMs = new Date(user.lockedUntil).getTime();
    const nowMs = Date.now();
    if (lockedUntilMs > nowMs) {
      await verifyPassword(input.password, DUMMY_HASH); // preserve timing
      const retryAfter = Math.ceil((lockedUntilMs - nowMs) / 1000);
      logger.warn(
        { userId: user.id, email: user.email, retryAfter },
        'login rejected: account locked',
      );
      throw new AccountLockedError(retryAfter);
    }
  }

  // Constant-time: always run bcrypt even if user not found (prevents timing attacks)
  const valid = await verifyPassword(input.password, user?.passwordHash || DUMMY_HASH);

  if (!valid || !user || !user.passwordHash) {
    // Only track failures against real accounts. Unknown-email probes are
    // already limited by the per-IP rate limiter.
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

  // Successful login — reset failure counter + lockout state.
  if ((user.failedLoginCount ?? 0) > 0 || user.lockedUntil) {
    const now = new Date().toISOString();
    await db
      .update(users)
      .set({ failedLoginCount: 0, lockedUntil: null, updatedAt: now })
      .where(eq(users.id, user.id));
  }

  const tokens = await createSession(
    { id: user.id, role: user.role, emailVerified: user.emailVerified },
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
