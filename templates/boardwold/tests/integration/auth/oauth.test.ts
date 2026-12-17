// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { eq, and } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const s = await import('@/lib/db/schema');
  const client = new PGlite();
  const db = drizzle(client, { schema: s });
  await migrate(db, { migrationsFolder: './src/lib/db/migrations' });
  return { db };
});

import { db } from '@/lib/db';
import { register } from '@/services/auth.service';
import {
  generateOAuthState,
  verifyOAuthState,
  resolveOAuthAccount,
} from '@/lib/auth/oauth';

describe('OAuth', () => {
  beforeEach(async () => {
    await db.delete(schema.oauthAccounts);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);
  });

  describe('state token', () => {
    it('generates and verifies a valid state token', async () => {
      const state = generateOAuthState();
      expect(verifyOAuthState(state)).toBe(true);
    });

    it('rejects tampered state token', async () => {
      const state = generateOAuthState();
      const tampered = state.replace(/.$/, 'x'); // Change last char
      expect(verifyOAuthState(tampered)).toBe(false);
    });

    it('rejects malformed state token', async () => {
      expect(verifyOAuthState('no-dot-separator')).toBe(false);
      expect(verifyOAuthState('')).toBe(false);
    });
  });

  describe('resolveOAuthAccount', () => {
    it('creates new user for unknown email', async () => {
      const result = await resolveOAuthAccount({
        provider: 'google',
        providerUserId: 'google-123',
        email: 'new-oauth@example.com',
        name: 'OAuth User',
        avatarUrl: 'https://example.com/avatar.jpg',
      });

      expect(result.user.email).toBe('new-oauth@example.com');
      expect(result.user.emailVerified).toBe(true);
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();

      // Verify OAuth account was created
      const [oauthAccount] = await db
        .select()
        .from(schema.oauthAccounts)
        .where(
          and(
            eq(schema.oauthAccounts.provider, 'google'),
            eq(schema.oauthAccounts.providerUserId, 'google-123'),
          ),
        )
        .limit(1);

      expect(oauthAccount).toBeDefined();
      expect(oauthAccount?.userId).toBe(result.user.id);
    });

    it('refuses to auto-link OAuth to a password-based local account (takeover defence)', async () => {
      // Register a password-based account first.
      const registerResult = await register({
        email: 'existing@example.com',
        password: 'SecureP@ss123!',
        name: 'Existing User',
      });

      // Attacker controls a GitHub account with the same email. We must REFUSE
      // to auto-link — otherwise the attacker logs in as the victim.
      await expect(
        resolveOAuthAccount({
          provider: 'github',
          providerUserId: 'github-456',
          email: 'existing@example.com',
          name: 'GitHub User',
          username: 'existinguser',
        }),
      ).rejects.toMatchObject({ code: 'OAUTH_LINK_REQUIRES_LOGIN' });

      // Confirm no OAuth link was created for that user.
      const links = await db
        .select()
        .from(schema.oauthAccounts)
        .where(eq(schema.oauthAccounts.userId, registerResult.user.id));
      expect(links).toHaveLength(0);
    });

    it('reuses existing OAuth link on repeat login', async () => {
      // First login creates user + OAuth link
      const first = await resolveOAuthAccount({
        provider: 'google',
        providerUserId: 'google-repeat',
        email: 'repeat@example.com',
        name: 'Repeat User',
      });

      // Second login reuses existing link
      const second = await resolveOAuthAccount({
        provider: 'google',
        providerUserId: 'google-repeat',
        email: 'repeat@example.com',
        name: 'Repeat User Updated',
      });

      expect(second.user.id).toBe(first.user.id);

      // Only one OAuth account should exist
      const oauthAccounts = await db
        .select()
        .from(schema.oauthAccounts)
        .where(eq(schema.oauthAccounts.providerUserId, 'google-repeat'))
        ;

      expect(oauthAccounts).toHaveLength(1);
    });

    it('creates user without password for OAuth-only signups', async () => {
      await resolveOAuthAccount({
        provider: 'google',
        providerUserId: 'google-nopass',
        email: 'nopass@example.com',
        name: 'No Password User',
      });

      const [user] = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.email, 'nopass@example.com'))
        .limit(1);

      expect(user?.passwordHash).toBeNull();
    });
  });
});
