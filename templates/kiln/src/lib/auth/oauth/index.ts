import { v4 as uuidv4 } from 'uuid';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { eq, and, isNull } from 'drizzle-orm';
import { db } from '@/lib/db';
import { users, oauthAccounts } from '@/lib/db/schema';
import { createSession } from '@/lib/auth/session';
import { generateToken } from '@/lib/auth/hash';
import { AppError } from '@/lib/errors';
import { requireProductionEnvVars } from '@/lib/env';
import { logger } from '@/lib/logger';
import type { AuthResult } from '@/services/auth.service';
import { logAction } from '@/services/audit.service';

// ─── State Token (CSRF Protection) ──────────────────────
// We use signed HMAC state tokens (stateless) rather than DB storage.
// Format: random_token.timestamp.signature — verifiable without DB lookup.

let stateSecretCache: string | null = null;
const PLACEHOLDER_SECRET_PATTERNS = [
  'change-me',
  'change-in-production',
  'dev-only',
  'demo-secret',
];

function isPlaceholderSecret(value: string): boolean {
  const lower = value.toLowerCase();
  return PLACEHOLDER_SECRET_PATTERNS.some((pattern) => lower.includes(pattern));
}

function getStateSecret(): string {
  if (stateSecretCache) return stateSecretCache;

  const dedicated = process.env.OAUTH_STATE_SECRET;
  if (dedicated) {
    if (
      process.env.NODE_ENV === 'production' &&
      isPlaceholderSecret(dedicated)
    ) {
      throw new Error(
        'OAUTH_STATE_SECRET contains a placeholder value. Set a unique, random secret for production.',
      );
    }
    stateSecretCache = dedicated;
    return stateSecretCache;
  }

  // In dev/test, generate a random secret per process (no hardcoded secret in source)
  stateSecretCache = randomBytes(32).toString('hex');
  return stateSecretCache;
}

function assertOAuthSecretConfigured(): void {
  requireProductionEnvVars(['OAUTH_STATE_SECRET']);
}

const STATE_MAX_AGE_MS = 10 * 60 * 1000; // 10 minutes

function signOAuthStateToken(
  token: string,
  timestamp: string,
  stateSecret: string,
  binding: string,
): string {
  return createHmac('sha256', stateSecret).update(`${token}:${timestamp}:${binding}`).digest('hex');
}

/**
 * Generate a CSRF state token. The HMAC binds the state to a per-request
 * `binding` value that must reproduce in the callback — this prevents an
 * attacker from pre-generating a valid state on their own browser and
 * tricking a signed-in victim's browser into completing the link callback
 * with the attacker's OAuth profile (account-takeover via OAuth link).
 */
export function generateOAuthState(binding: string = ''): string {
  assertOAuthSecretConfigured();
  const stateSecret = getStateSecret();
  const token = generateToken();
  const timestamp = Date.now().toString(36);
  const signature = signOAuthStateToken(token, timestamp, stateSecret, binding);
  return `${token}.${timestamp}.${signature}`;
}

export function verifyOAuthState(state: string, binding: string = ''): boolean {
  assertOAuthSecretConfigured();
  const stateSecret = getStateSecret();
  const parts = state.split('.');
  if (parts.length !== 3) return false;
  const [token, timestamp, signature] = parts;
  if (!token || !timestamp || !signature) return false;

  // Check expiry
  const createdAt = parseInt(timestamp, 36);
  if (isNaN(createdAt) || Date.now() - createdAt > STATE_MAX_AGE_MS) return false;

  const expected = signOAuthStateToken(token, timestamp, stateSecret, binding);
  if (signature.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

// ─── Per-request binding helpers ────────────────────────
// The `binding` value mixed into the state HMAC. Callers compute it from
// request cookies; both start and callback must produce the same value.

export const OAUTH_NONCE_COOKIE = 'oauthNonce';
export const OAUTH_NONCE_TTL_MS = STATE_MAX_AGE_MS;

import { hashToken } from '@/lib/auth/hash';

export function computeOAuthBinding(
  refreshCookieRaw: string | undefined,
  oauthNonce: string | undefined,
): string {
  const refreshHash = refreshCookieRaw ? hashToken(refreshCookieRaw) : '';
  // Keyed with the dedicated OAUTH_STATE_SECRET (not a hardcoded literal) so the
  // binding cannot be forged offline. The `oauth-binding:` prefix domain-separates
  // this HMAC from signOAuthStateToken's, which shares the same key.
  return createHmac('sha256', getStateSecret())
    .update(`oauth-binding:${refreshHash}|${oauthNonce ?? ''}`)
    .digest('hex');
}

export function generateOAuthNonce(): string {
  return randomBytes(24).toString('hex');
}

// ─── OAuth Profile ──────────────────────────────────────

export interface OAuthProfile {
  provider: 'google' | 'github';
  providerUserId: string;
  email: string;
  emailVerified?: boolean;
  name: string;
  avatarUrl?: string;
  username?: string;
}

interface OAuthResolveMeta {
  userAgent?: string;
  ipAddress?: string;
  linkUserId?: string;
  linkReauthenticated?: boolean;
}

// ─── OAuth Account Resolution ───────────────────────────
// 1. Check if OAuth account already linked → login as that user
// 2. Check if email matches existing user → link OAuth + login
// 3. New email → create user + link OAuth + login

// PostgreSQL unique constraint violation code
const PG_UNIQUE_VIOLATION = '23505';

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: string }).code === PG_UNIQUE_VIOLATION
  );
}

async function auditOAuthSuccess(
  userId: string,
  provider: OAuthProfile['provider'],
  resolution: 'existing_oauth' | 'existing_user' | 'new_user',
  meta: { userAgent?: string; ipAddress?: string },
): Promise<void> {
  await logAction({
    userId,
    action: 'user.login',
    details: { method: 'oauth', provider, resolution },
    ipAddress: meta.ipAddress ?? null,
    userAgent: meta.userAgent ?? null,
  });

  if (resolution !== 'existing_oauth') {
    await logAction({
      userId,
      action: 'oauth.link',
      entityType: 'oauth_account',
      details: { provider, resolution },
      ipAddress: meta.ipAddress ?? null,
      userAgent: meta.userAgent ?? null,
    });
  }
}

export async function resolveOAuthAccount(
  profile: OAuthProfile,
  meta: OAuthResolveMeta = {},
): Promise<AuthResult> {
  if (profile.emailVerified === false) {
    throw new AppError(
      'OAUTH_EMAIL_NOT_PROVIDED',
      'OAuth provider did not return a verified email address',
      400,
    );
  }

  const now = new Date().toISOString();
  const { linkUserId, linkReauthenticated, ...sessionMeta } = meta;
  if (linkUserId && !linkReauthenticated) {
    throw new AppError(
      'REAUTH_REQUIRED',
      'Sign in again before linking an OAuth provider.',
      403,
    );
  }

  // All existence checks and conditional inserts run inside a single transaction
  // to prevent race conditions where two simultaneous OAuth logins for the same
  // account could violate unique constraints (idx_users_email_active_unique, uniq_oauth_provider_user).
  type ResolvedAccount =
    | { kind: 'existing_oauth'; userId: string; user: typeof users.$inferSelect; oauthId: string }
    | { kind: 'existing_user'; userId: string; user: typeof users.$inferSelect }
    | { kind: 'new_user'; userId: string };

  let resolved: ResolvedAccount;

  try {
    resolved = await db.transaction(async (tx): Promise<ResolvedAccount> => {
      // 1. Check for existing OAuth link
      const [existingOAuth] = await tx
        .select()
        .from(oauthAccounts)
        .where(
          and(
            eq(oauthAccounts.provider, profile.provider),
            eq(oauthAccounts.providerUserId, profile.providerUserId),
          ),
        )
        .limit(1);

      if (existingOAuth) {
        if (linkUserId && existingOAuth.userId !== linkUserId) {
          throw new AppError(
            'OAUTH_CONFLICT',
            'This OAuth account is already connected to another user.',
            409,
          );
        }

        const [user] = await tx
          .select()
          .from(users)
          .where(eq(users.id, existingOAuth.userId))
          .limit(1);

        if (!user || user.deletedAt) {
          throw new AppError('ACCOUNT_DELETED', 'User account has been deleted', 410);
        }

        return { kind: 'existing_oauth', userId: user.id, user, oauthId: existingOAuth.id };
      }

      if (linkUserId) {
        const [linkUser] = await tx.select().from(users).where(eq(users.id, linkUserId)).limit(1);

        if (!linkUser || linkUser.deletedAt) {
          throw new AppError('ACCOUNT_DELETED', 'User account has been deleted', 410);
        }

        const [existingProviderForUser] = await tx
          .select({ id: oauthAccounts.id })
          .from(oauthAccounts)
          .where(
            and(eq(oauthAccounts.userId, linkUserId), eq(oauthAccounts.provider, profile.provider)),
          )
          .limit(1);

        if (existingProviderForUser) {
          throw new AppError(
            'OAUTH_PROVIDER_ALREADY_LINKED',
            `A ${profile.provider} account is already connected to this user.`,
            409,
          );
        }

        await tx.insert(oauthAccounts).values({
          id: uuidv4(),
          userId: linkUserId,
          provider: profile.provider,
          providerUserId: profile.providerUserId,
          providerEmail: profile.email,
          providerUsername: profile.username,
          providerAvatarUrl: profile.avatarUrl,
          createdAt: now,
          updatedAt: now,
        });

        return { kind: 'existing_user', userId: linkUser.id, user: linkUser };
      }

      // 2. Check if email matches an existing user.
      //
      // Auto-linking an OAuth profile to an existing PASSWORD-based local account
      // via email match alone is a classic account-takeover vector: any attacker
      // who creates a GitHub/Google account with the victim's email takes over
      // the victim's local account. We refuse.
      //
      // Do not silently link a new OAuth provider by email match. Linking is a
      // settings action guarded by a fresh interactive session.
      const [existingUser] = await tx
        .select()
        .from(users)
        .where(and(eq(users.email, profile.email), isNull(users.deletedAt)))
        .limit(1);

      if (existingUser) {
        logger.warn(
          {
            userId: existingUser.id,
            provider: profile.provider,
            hasLocalPassword: Boolean(existingUser.passwordHash),
            localEmailVerified: Boolean(existingUser.emailVerified),
          },
          'OAuth auto-link refused; account already exists for email',
        );
        throw new AppError(
          'OAUTH_LINK_REQUIRES_LOGIN',
          'An account already exists for this email. Sign in first, then link this provider from Account Settings.',
          409,
        );
      }

      // 3. New user → create account + link OAuth atomically
      const userId = uuidv4();

      await tx.insert(users).values({
        id: userId,
        email: profile.email,
        emailVerified: true, // OAuth provider verified the email
        passwordHash: null, // OAuth users don't need a password
        name: profile.name,
        role: 'user',
        createdAt: now,
        updatedAt: now,
      });

      await tx.insert(oauthAccounts).values({
        id: uuidv4(),
        userId,
        provider: profile.provider,
        providerUserId: profile.providerUserId,
        providerEmail: profile.email,
        providerUsername: profile.username,
        providerAvatarUrl: profile.avatarUrl,
        createdAt: now,
        updatedAt: now,
      });

      return { kind: 'new_user', userId };
    });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      throw new AppError(
        'OAUTH_CONFLICT',
        'An account with this provider or email already exists. Please try signing in again.',
        409,
      );
    }
    throw err;
  }

  // Post-transaction: update non-critical metadata and create session
  if (resolved.kind === 'existing_oauth') {
    // Update OAuth metadata — non-critical, failures must not block login
    try {
      await db
        .update(oauthAccounts)
        .set({
          providerEmail: profile.email,
          providerUsername: profile.username,
          providerAvatarUrl: profile.avatarUrl,
          updatedAt: now,
        })
        .where(eq(oauthAccounts.id, resolved.oauthId));
    } catch (err) {
      logger.warn({ err }, 'Failed to update OAuth account metadata');
    }

    const tokens = await createSession(
      { id: resolved.user.id, role: resolved.user.role },
      sessionMeta,
    );
    await auditOAuthSuccess(resolved.user.id, profile.provider, resolved.kind, sessionMeta);

    return {
      user: {
        id: resolved.user.id,
        email: resolved.user.email,
        name: resolved.user.name,
        role: resolved.user.role,
        emailVerified: resolved.user.emailVerified,
        createdAt: resolved.user.createdAt,
      },
      ...tokens,
    };
  }

  if (resolved.kind === 'existing_user') {
    const tokens = await createSession(
      { id: resolved.user.id, role: resolved.user.role },
      sessionMeta,
    );
    await auditOAuthSuccess(resolved.user.id, profile.provider, resolved.kind, sessionMeta);

    return {
      user: {
        id: resolved.user.id,
        email: resolved.user.email,
        name: resolved.user.name,
        role: resolved.user.role,
        emailVerified: true,
        createdAt: resolved.user.createdAt,
      },
      ...tokens,
    };
  }

  // resolved.kind === 'new_user'
  const tokens = await createSession({ id: resolved.userId, role: 'user' }, sessionMeta);
  await auditOAuthSuccess(resolved.userId, profile.provider, resolved.kind, sessionMeta);

  return {
    user: {
      id: resolved.userId,
      email: profile.email,
      name: profile.name,
      role: 'user',
      emailVerified: true,
      createdAt: now,
    },
    ...tokens,
  };
}
