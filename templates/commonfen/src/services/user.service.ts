import { v4 as uuidv4 } from 'uuid';
import { eq, and, count, ne, or } from 'drizzle-orm';
import { db } from '@/lib/db';
import { users, oauthAccounts, follows, emailVerifications, passwordResets, magicLinks, blockedUsers } from '@/lib/db/schema';
import { generateToken, hashToken } from '@/lib/auth/hash';
import { sendEmail, verificationEmail } from '@/lib/email';
import { NotFoundError, AppError, ForbiddenError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import type { UpdateProfileInput } from '@/validators/user.schema';

const PG_UNIQUE_VIOLATION = '23505';

function isUniqueConstraintError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  const candidate = err as { code?: string; cause?: { code?: string } };
  return candidate.code === PG_UNIQUE_VIOLATION || candidate.cause?.code === PG_UNIQUE_VIOLATION;
}

export type ProfileVisibility = 'public' | 'private';

export interface UserProfile {
  id: string;
  email: string;
  emailVerified: boolean;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  role: string;
  hasPassword: boolean;
  profileVisibility: ProfileVisibility;
  createdAt: string;
  updatedAt: string;
}

/** Owner-facing profile getter — returns full data including email + visibility setting. */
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
      profileVisibility: users.profileVisibility,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!row) {
    throw new NotFoundError('User', userId);
  }

  const { passwordHash, profileVisibility, ...profile } = row;
  return {
    ...profile,
    hasPassword: passwordHash !== null,
    profileVisibility: (profileVisibility === 'private' ? 'private' : 'public') as ProfileVisibility,
  };
}

export interface PublicProfile {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: string;
  followerCount: number;
  followingCount: number;
  isFollowedByViewer: boolean;
  blockedByViewer: boolean;
}

/**
 * Public profile view — what another user sees when visiting someone's profile page.
 * Social / Community Social rules:
 *   - Public profile: visible to everyone (including anonymous viewers).
 *   - Private profile: visible ONLY to the owner and confirmed followers.
 *   - Unauthorised / non-follower viewers on a private profile get a 404
 *     (NotFoundError), not a 403, to prevent user-existence enumeration.
 */
export async function getPublicProfile(
  targetUserId: string,
  viewerUserId: string | null,
): Promise<PublicProfile> {
  const [row] = await db
    .select({
      id: users.id,
      name: users.name,
      bio: users.bio,
      avatarUrl: users.avatarUrl,
      profileVisibility: users.profileVisibility,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, targetUserId))
    .limit(1);

  if (!row) {
    throw new NotFoundError('User', targetUserId);
  }

  const isOwner = viewerUserId !== null && viewerUserId === targetUserId;
  let blockedByViewer = false;
  if (viewerUserId !== null && !isOwner) {
    const [blockRow] = await db
      .select({ blockerId: blockedUsers.blockerId })
      .from(blockedUsers)
      .where(or(
        and(eq(blockedUsers.blockerId, viewerUserId), eq(blockedUsers.blockedId, targetUserId)),
        and(eq(blockedUsers.blockerId, targetUserId), eq(blockedUsers.blockedId, viewerUserId)),
      ))
      .limit(1);
    if (blockRow) {
      if (blockRow.blockerId === viewerUserId) {
        blockedByViewer = true;
      } else {
        throw new NotFoundError('User', targetUserId);
      }
    }
  }

  // Follower check is only needed for private profiles with a signed-in viewer
  // who is not the owner. Anonymous viewers cannot be followers.
  let isFollower = false;
  if (row.profileVisibility === 'private' && viewerUserId !== null && !isOwner) {
    const [followRow] = await db
      .select({ followerId: follows.followerId })
      .from(follows)
      .where(and(eq(follows.followerId, viewerUserId), eq(follows.followeeId, targetUserId)))
      .limit(1);
    isFollower = followRow !== undefined;
  }

  if (row.profileVisibility === 'private' && !isOwner && !isFollower && !blockedByViewer) {
    // Hide existence by returning 404 instead of 403 — prevents user enumeration
    // via "is this handle private or missing?" probes.
    throw new NotFoundError('User', targetUserId);
  }

  const [followersRow] = await db
    .select({ value: count() })
    .from(follows)
    .where(eq(follows.followeeId, targetUserId));

  const [followingRow] = await db
    .select({ value: count() })
    .from(follows)
    .where(eq(follows.followerId, targetUserId));

  let isFollowedByViewer = false;
  if (viewerUserId !== null && !isOwner) {
    if (isFollower) {
      // Already resolved above for private-profile visibility check.
      isFollowedByViewer = true;
    } else {
      const [viewerFollowRow] = await db
        .select({ followerId: follows.followerId })
        .from(follows)
        .where(and(eq(follows.followerId, viewerUserId), eq(follows.followeeId, targetUserId)))
        .limit(1);
      isFollowedByViewer = viewerFollowRow !== undefined;
    }
  }

  const { profileVisibility: _v, ...publicProfile } = row;
  void _v;
  return {
    ...publicProfile,
    followerCount: Number(followersRow?.value ?? 0),
    followingCount: Number(followingRow?.value ?? 0),
    isFollowedByViewer: blockedByViewer ? false : isFollowedByViewer,
    blockedByViewer,
  };
}

export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<UserProfile> {
  const now = new Date().toISOString();
  let verificationToken: string | null = null;
  let verificationEmailAddress: string | null = null;

  try {
    await db.transaction(async (tx) => {
      const updates: Record<string, unknown> = { updatedAt: now };

      if (input.name !== undefined) updates.name = input.name;
      if (input.bio !== undefined) updates.bio = input.bio;
      if (input.email !== undefined) {
        const [current] = await tx
          .select({ email: users.email })
          .from(users)
          .where(eq(users.id, userId))
          .limit(1);

        if (!current) {
          throw new NotFoundError('User', userId);
        }

        if (input.email !== current.email) {
          const [existing] = await tx
            .select({ id: users.id })
            .from(users)
            .where(and(eq(users.email, input.email), ne(users.id, userId)))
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
      if (input.profileVisibility !== undefined) updates.profileVisibility = input.profileVisibility;

      const result = await tx.update(users)
        .set(updates)
        .where(eq(users.id, userId))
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

// Re-export ForbiddenError usage note: getPublicProfile deliberately surfaces NotFoundError
// (not Forbidden) on private-profile violations to prevent user-existence enumeration.
// If a future feature (e.g. blocked-user list) wants to 403 instead, wire that explicitly.
void ForbiddenError;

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
      .where(eq(users.id, userId))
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
