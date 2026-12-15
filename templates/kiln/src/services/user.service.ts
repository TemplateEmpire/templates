import { v4 as uuidv4 } from 'uuid';
import { eq, and, count, ne, isNull } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  users,
  oauthAccounts,
  emailVerifications,
  passwordResets,
  magicLinks,
  sessions,
} from '@/lib/db/schema';
import { generateToken, hashToken } from '@/lib/auth/hash';
import { assertCurrentPassword } from '@/lib/auth/reauth';
import { sendEmail, verificationEmail } from '@/lib/email';
import { NotFoundError, AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import type { UpdateProfileInput } from '@/validators/user.schema';

const PG_UNIQUE_VIOLATION = '23505';

function isUniqueConstraintError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  const candidate = err as { code?: string; cause?: { code?: string } };
  return candidate.code === PG_UNIQUE_VIOLATION || candidate.cause?.code === PG_UNIQUE_VIOLATION;
}

export interface UserProfile {
  id: string;
  email: string;
  emailVerified: boolean;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  role: string;
  hasPassword: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function getProfile(userId: string): Promise<UserProfile> {
  const [row] = await db
    .select({
      id: users.id,
      email: users.email,
      emailVerified: users.emailVerified,
      name: users.name,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
      role: users.role,
      passwordHash: users.passwordHash,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .where(and(eq(users.id, userId), isNull(users.deletedAt)))
    .limit(1);

  if (!row) {
    throw new NotFoundError('User', userId);
  }

  const { passwordHash, ...profile } = row;
  return { ...profile, hasPassword: passwordHash !== null };
}

export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<UserProfile> {
  const now = new Date().toISOString();
  let verificationToken: string | null = null;
  let verificationEmailAddress: string | null = null;
  let verifiedEmailPasswordHash: string | null = null;

  if (input.email !== undefined) {
    const [current] = await db
      .select({ email: users.email, passwordHash: users.passwordHash })
      .from(users)
      .where(and(eq(users.id, userId), isNull(users.deletedAt)))
      .limit(1);

    if (!current) {
      throw new NotFoundError('User', userId);
    }

    if (input.email !== current.email) {
      if (!current.passwordHash) {
        throw new AppError(
          'REAUTH_REQUIRED',
          'Set a password before changing your email address.',
          403,
        );
      }
      if (!input.currentPassword) {
        throw new AppError(
          'REAUTH_REQUIRED',
          'Current password is required to change your email address.',
          403,
        );
      }
      await assertCurrentPassword({
        userId,
        password: input.currentPassword,
        passwordHash: current.passwordHash,
      });
      verifiedEmailPasswordHash = current.passwordHash;
    }
  }

  try {
    await db.transaction(async (tx) => {
      const updates: Record<string, unknown> = { updatedAt: now };

      if (input.name !== undefined) updates.name = input.name;
      if (input.bio !== undefined) updates.bio = input.bio;
      if (input.email !== undefined) {
        const [current] = await tx
          .select({ email: users.email, passwordHash: users.passwordHash })
          .from(users)
          .where(and(eq(users.id, userId), isNull(users.deletedAt)))
          .limit(1);

        if (!current) {
          throw new NotFoundError('User', userId);
        }

        const emailChanged = input.email !== current.email;
        if (emailChanged) {
          if (!current.passwordHash) {
            throw new AppError(
              'REAUTH_REQUIRED',
              'Set a password before changing your email address.',
              403,
            );
          }
          if (current.passwordHash !== verifiedEmailPasswordHash) {
            throw new AppError(
              'REAUTH_REQUIRED',
              'Re-enter your current password before changing your email address.',
              403,
            );
          }

          const [existing] = await tx
            .select({ id: users.id })
            .from(users)
            .where(and(
              eq(users.email, input.email),
              ne(users.id, userId),
              isNull(users.deletedAt),
            ))
            .limit(1);

          if (existing) {
            throw new AppError('EMAIL_EXISTS', 'Email is already in use', 409);
          }

          verificationToken = generateToken();
          verificationEmailAddress = input.email;
          updates.email = input.email;
          updates.emailVerified = false;
        }
      }

      const result = await tx.update(users)
        .set(updates)
        .where(and(eq(users.id, userId), isNull(users.deletedAt)))
        .returning({ id: users.id });

      if (result.length === 0) {
        throw new NotFoundError('User', userId);
      }

      if (verificationToken) {
        await tx.delete(passwordResets)
          .where(eq(passwordResets.userId, userId));
        await tx.delete(magicLinks)
          .where(eq(magicLinks.userId, userId));
        await tx.delete(emailVerifications)
          .where(eq(emailVerifications.userId, userId));
        await tx.delete(sessions)
          .where(eq(sessions.userId, userId));

        await tx.insert(emailVerifications)
          .values({
            id: uuidv4(),
            userId,
            tokenHash: hashToken(verificationToken),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            createdAt: now,
          });
      }
    });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      throw new AppError('EMAIL_EXISTS', 'Email is already in use', 409);
    }
    throw err;
  }

  if (verificationToken && verificationEmailAddress) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const verifyUrl = `${appUrl}/verify-email?token=${verificationToken}`;
    void sendEmail({ to: verificationEmailAddress, ...verificationEmail(verifyUrl) }).catch((err) => {
      logger.error({ err, userId }, 'Failed to send verification email after profile email change');
    });
  }

  return getProfile(userId);
}

export interface ConnectedAccount {
  provider: string;
  providerEmail: string | null;
  providerUsername: string | null;
  createdAt: string;
}

export async function getConnectedAccounts(userId: string): Promise<{ accounts: ConnectedAccount[] }> {
  const rows = await db
    .select({
      provider: oauthAccounts.provider,
      providerEmail: oauthAccounts.providerEmail,
      providerUsername: oauthAccounts.providerUsername,
      createdAt: oauthAccounts.createdAt,
    })
    .from(oauthAccounts)
    .where(eq(oauthAccounts.userId, userId));

  return { accounts: rows };
}

export async function disconnectAccount(userId: string, provider: string): Promise<{ disconnected: true }> {
  return await db.transaction(async (tx) => {
    // Verify the account exists
    const [account] = await tx
      .select({ id: oauthAccounts.id })
      .from(oauthAccounts)
      .where(and(eq(oauthAccounts.userId, userId), eq(oauthAccounts.provider, provider)))
      .limit(1);

    if (!account) {
      throw new NotFoundError('Connected account', provider);
    }

    // Safety: can't disconnect if user has no password and this is the only OAuth account
    const [user] = await tx
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(and(eq(users.id, userId), isNull(users.deletedAt)))
      .limit(1);

    const [accountCountRow] = await tx
      .select({ value: count() })
      .from(oauthAccounts)
      .where(eq(oauthAccounts.userId, userId))
      .limit(1);

    if (!user?.passwordHash && (accountCountRow?.value ?? 0) <= 1) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Cannot disconnect your only login method. Set a password first.',
        400,
      );
    }

    await tx.delete(oauthAccounts)
      .where(and(eq(oauthAccounts.userId, userId), eq(oauthAccounts.provider, provider)));

    return { disconnected: true as const };
  });
}
