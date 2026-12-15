// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { eq } from 'drizzle-orm';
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
import { getProfile, updateProfile } from '@/services/user.service';

describe('user profile', () => {
  let userId: string;

  beforeEach(async () => {
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);

    const result = await register({
      email: 'profile@example.com',
      password: 'SecureP@ss123!',
      name: 'Profile User',
    });
    userId = result.user.id;
  });

  it('returns user profile', async () => {
    const profile = await getProfile(userId);
    expect(profile.email).toBe('profile@example.com');
    expect(profile.name).toBe('Profile User');
    expect(profile.role).toBe('user');
    expect(profile.bio).toBeNull();
    expect(profile.avatarUrl).toBeNull();
  });

  it('throws for non-existent user', async () => {
    await expect(getProfile('non-existent')).rejects.toThrow('User not found');
  });

  it('treats soft-deleted users as not found', async () => {
    await db.update(schema.users)
      .set({ deletedAt: new Date().toISOString() })
      .where(eq(schema.users.id, userId));

    await expect(getProfile(userId)).rejects.toThrow('User not found');
    await expect(updateProfile(userId, { name: 'Should Not Save' }))
      .rejects.toThrow('User not found');
  });

  it('updates name', async () => {
    const updated = await updateProfile(userId, { name: 'New Name' });
    expect(updated.name).toBe('New Name');
  });

  it('updates bio', async () => {
    const updated = await updateProfile(userId, { bio: 'Hello world' });
    expect(updated.bio).toBe('Hello world');
  });

  it('updates multiple fields', async () => {
    const updated = await updateProfile(userId, { name: 'Jane', bio: 'Developer' });
    expect(updated.name).toBe('Jane');
    expect(updated.bio).toBe('Developer');
  });

  it('updates email and clears verification', async () => {
    await db.update(schema.users)
      .set({ emailVerified: true })
      .where(eq(schema.users.id, userId));
    const [oldVerification] = await db
      .select({ tokenHash: schema.emailVerifications.tokenHash })
      .from(schema.emailVerifications)
      .where(eq(schema.emailVerifications.userId, userId));

    const updated = await updateProfile(userId, {
      email: 'new@example.com',
      currentPassword: 'SecureP@ss123!',
    });
    const verifications = await db
      .select({ tokenHash: schema.emailVerifications.tokenHash })
      .from(schema.emailVerifications)
      .where(eq(schema.emailVerifications.userId, userId));

    expect(updated.email).toBe('new@example.com');
    expect(updated.emailVerified).toBe(false);
    expect(verifications).toHaveLength(1);
    expect(verifications[0]?.tokenHash).not.toBe(oldVerification?.tokenHash);
  });

  it('requires current password before changing email', async () => {
    await expect(updateProfile(userId, { email: 'new@example.com' }))
      .rejects.toThrow('Current password is required');
    await expect(updateProfile(userId, {
      email: 'new@example.com',
      currentPassword: 'WrongPassword123!',
    })).rejects.toThrow('Current password is incorrect');
  });

  it('keeps verification when email is unchanged', async () => {
    await db.update(schema.users)
      .set({ emailVerified: true })
      .where(eq(schema.users.id, userId));

    const updated = await updateProfile(userId, { email: 'profile@example.com' });

    expect(updated.email).toBe('profile@example.com');
    expect(updated.emailVerified).toBe(true);
  });

  it('rejects duplicate emails', async () => {
    await register({
      email: 'other@example.com',
      password: 'SecureP@ss123!',
      name: 'Other User',
    });

    await expect(updateProfile(userId, {
      email: 'other@example.com',
      currentPassword: 'SecureP@ss123!',
    }))
      .rejects.toThrow('Email is already in use');
  });

  it('preserves unchanged fields', async () => {
    await updateProfile(userId, { bio: 'Bio text' });
    const profile = await getProfile(userId);
    expect(profile.name).toBe('Profile User');
    expect(profile.bio).toBe('Bio text');
  });
});
