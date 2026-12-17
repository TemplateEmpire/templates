import { v4 as uuidv4 } from 'uuid';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { eq, and } from 'drizzle-orm';
import { db } from '@/lib/db';
import { users, oauthAccounts } from '@/lib/db/schema';
import { createSession } from '@/lib/auth/session';
import { generateToken } from '@/lib/auth/hash';
import { AppError } from '@/lib/errors';
import { requireProductionEnvVars } from '@/lib/env';
import { logger } from '@/lib/logger';
import { logAction } from '@/services/audit.service';
import type { AuthResult } from '@/services/auth.service';

// ─── State Token (CSRF Protection) ──────────────────────
// We use signed HMAC state tokens (stateless) rather than DB storage.
// Format: random_token.timestamp.signature — verifiable without DB lookup.

let stateSecretCache: string | null = null;

function getStateSecret(): string {
  if (stateSecretCache) return stateSecretCache;

  const dedicated = process.env.OAUTH_STATE_SECRET;
  if (dedicated) {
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
  return createHmac('sha256', stateSecret)
    .update(`${token}:${timestamp}:${binding}`)
    .digest('hex');
}

/**
 * Generate a CSRF state token. The HMAC binds the state to a per-request
 * `binding` value that must reproduce in the callback — this prevents an
 * attacker from pre-generating a valid state on their own browser and
 * tricking a signed-in victim's browser into completing the link callback
 * with the attacker's OAuth profile (account-takeover via OAuth link).
 *
 * Callers MUST pass the same binding value the callback can reproduce —
 * typically a hash of the refresh-cookie token (when signed in) plus a
 * one-shot oauth-nonce cookie. Empty strings are accepted but defeat the
 * binding; only used by tests and during a short transition window.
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
//
// Components:
//   - hash of the refresh-cookie token (when present) — binds the state to
//     the signed-in user, so an attacker's state can never be redeemed in a
//     victim's browser for the link path.
//   - one-shot nonce stored in a short-lived httpOnly cookie set at start —
//     binds sign-in flows even when no session exists yet.

// Provider-scoped cookie names so two concurrent OAuth flows (e.g. Google in
// one tab, GitHub in another) cannot clobber each other's nonces. Allowed
// providers are validated against the OAuthProfile['provider'] union below.
const OAUTH_NONCE_COOKIE_PREFIX = 'oauthNonce';
export function oauthNonceCookieName(provider: 'google' | 'github'): string {
  return `${OAUTH_NONCE_COOKIE_PREFIX}_${provider}`;
}
export const OAUTH_NONCE_TTL_MS = STATE_MAX_AGE_MS;

import { hashToken } from '@/lib/auth/hash';

export function computeOAuthBinding(
  refreshCookieRaw: string | undefined,
  oauthNonce: string | undefined,
): string {
  const refreshHash = refreshCookieRaw ? hashToken(refreshCookieRaw) : '';
  return createHmac('sha256', 'oauth-binding')
    .update(`${refreshHash}|${oauthNonce ?? ''}`)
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
  name: string;
  avatarUrl?: string;
  username?: string;
}

// ─── OAuth Account Resolution ───────────────────────────
// 1. Check if OAuth account already linked → login as that user
// 2. Check if email matches existing user → link OAuth + login
// 3. New email → create user + link OAuth + login

// PostgreSQL unique constraint violation code
const PG_UNIQUE_VIOLATION = '23505';

// ─── Link OAuth to currently-signed-in user ─────────────
// Sister flow to resolveOAuthAccount. Called when the OAuth callback detects
// the user is already authenticated (refresh cookie validates), so this is
// a "Connect from Settings" action — not a sign-in. No new session is minted;
// we just attach the OAuth account row to the existing user.
//
// Skips the "account exists with password — refuse to link" safety check that
// resolveOAuthAccount enforces: that check exists to prevent OAuth-only signup
// flows from hijacking password accounts. Here the user has already proved
// ownership of the local account by holding a valid refresh token.

export type LinkOAuthResult =
  | { kind: 'linked' }
  | { kind: 'already_linked_to_self' }
  | { kind: 'taken_by_another' };

export async function linkOAuthToUser(
  userId: string,
  profile: OAuthProfile,
): Promise<LinkOAuthResult> {
  // Is this provider+providerUserId already linked anywhere?
  const [existing] = await db
    .select()
    .from(oauthAccounts)
    .where(
      and(
        eq(oauthAccounts.provider, profile.provider),
        eq(oauthAccounts.providerUserId, profile.providerUserId),
      ),
    )
    .limit(1);

  if (existing) {
    if (existing.userId === userId) {
      return { kind: 'already_linked_to_self' };
    }
    // Forensic signal: someone is trying to attach a provider identity already
    // bound to a different local user. Best-effort log; never block the flow.
    await logAction({
      userId,
      action: 'oauth.link.blocked',
      entityType: 'oauth_account',
      entityId: existing.id,
      details: { provider: profile.provider, reason: 'taken_by_another' },
    });
    return { kind: 'taken_by_another' };
  }

  const now = new Date().toISOString();
  try {
    await db.insert(oauthAccounts).values({
      id: uuidv4(),
      userId,
      provider: profile.provider,
      providerUserId: profile.providerUserId,
      providerEmail: profile.email,
      providerUsername: profile.username ?? null,
      providerAvatarUrl: profile.avatarUrl ?? null,
      createdAt: now,
      updatedAt: now,
    });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      // Race: another request linked this provider+providerUserId between our
      // SELECT and INSERT. Re-check who owns it now.
      const [late] = await db
        .select()
        .from(oauthAccounts)
        .where(
          and(
            eq(oauthAccounts.provider, profile.provider),
            eq(oauthAccounts.providerUserId, profile.providerUserId),
          ),
        )
        .limit(1);
      if (late?.userId === userId) return { kind: 'already_linked_to_self' };
      return { kind: 'taken_by_another' };
    }
    throw err;
  }
  return { kind: 'linked' };
}

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: string }).code === PG_UNIQUE_VIOLATION
  );
}

export async function resolveOAuthAccount(
  profile: OAuthProfile,
  meta: { userAgent?: string; ipAddress?: string } = {},
): Promise<AuthResult> {
  const now = new Date().toISOString();

  // All existence checks and conditional inserts run inside a single transaction
  // to prevent race conditions where two simultaneous OAuth logins for the same
  // account could violate unique constraints (users_email_unique, uniq_oauth_provider_user).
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
        const [user] = await tx
          .select()
          .from(users)
          .where(eq(users.id, existingOAuth.userId))
          .limit(1);

        if (!user) {
          throw new AppError('ACCOUNT_DELETED', 'User account has been deleted', 410);
        }

        return { kind: 'existing_oauth', userId: user.id, user, oauthId: existingOAuth.id };
      }

      // 2. Check if email matches an existing user.
      //
      // Auto-linking an OAuth profile to an existing PASSWORD-based local account
      // via email match alone is a classic account-takeover vector: any attacker
      // who creates a GitHub/Google account with the victim's email takes over
      // the victim's local account. We refuse.
      //
      // Auto-linking is safe only when the existing user has NO passwordHash
      // (i.e. they are already an OAuth-only account) AND has a verified email
      // (so we can trust the stored email was genuinely theirs).
      //
      // When linking is refused, the user is told to sign in with their
      // password first and link the OAuth provider from account settings.
      const [existingUser] = await tx
        .select()
        .from(users)
        .where(eq(users.email, profile.email))
        .limit(1);

      if (existingUser) {
        const hasLocalPassword = Boolean(existingUser.passwordHash);
        const localEmailVerified = Boolean(existingUser.emailVerified);

        if (hasLocalPassword || !localEmailVerified) {
          logger.warn(
            {
              userId: existingUser.id,
              email: profile.email,
              provider: profile.provider,
              hasLocalPassword,
              localEmailVerified,
            },
            'OAuth auto-link refused: account exists with password or unverified email',
          );
          throw new AppError(
            'OAUTH_LINK_REQUIRES_LOGIN',
            'An account already exists for this email. Sign in with your password, then link this provider from Account Settings.',
            409,
          );
        }

        // Safe path: OAuth-only account with verified email — link atomically.
        await tx.insert(oauthAccounts)
          .values({
            id: uuidv4(),
            userId: existingUser.id,
            provider: profile.provider,
            providerUserId: profile.providerUserId,
            providerEmail: profile.email,
            providerUsername: profile.username,
            providerAvatarUrl: profile.avatarUrl,
            createdAt: now,
            updatedAt: now,
          });

        return { kind: 'existing_user', userId: existingUser.id, user: existingUser };
      }

      // 3. New user → create account + link OAuth atomically
      const userId = uuidv4();

      await tx.insert(users)
        .values({
          id: userId,
          email: profile.email,
          emailVerified: true, // OAuth provider verified the email
          passwordHash: null,  // OAuth users don't need a password
          name: profile.name,
          role: 'user',
          createdAt: now,
          updatedAt: now,
        });

      await tx.insert(oauthAccounts)
        .values({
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
      await db.update(oauthAccounts)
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
      { id: resolved.user.id, role: resolved.user.role, emailVerified: resolved.user.emailVerified },
      meta,
    );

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
      { id: resolved.user.id, role: resolved.user.role, emailVerified: true },
      meta,
    );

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

  // resolved.kind === 'new_user' — OAuth providers verify email before consent
  const tokens = await createSession(
    { id: resolved.userId, role: 'user', emailVerified: true },
    meta,
  );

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
