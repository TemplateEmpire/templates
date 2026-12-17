// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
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
import { getPublicProfile, updateProfile } from '@/services/user.service';
import { NotFoundError } from '@/lib/errors';

describe('public profile — visibility rules', () => {
  let ownerId: string;
  let viewerId: string;

  beforeEach(async () => {
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);

    const owner = await register({
      email: 'owner@example.com',
      password: 'SecureP@ss123!',
      name: 'Owner User',
    });
    ownerId = owner.user.id;

    const viewer = await register({
      email: 'viewer@example.com',
      password: 'SecureP@ss123!',
      name: 'Viewer User',
    });
    viewerId = viewer.user.id;
  });

  it('returns public fields for anonymous viewer when profile is public', async () => {
    const profile = await getPublicProfile(ownerId, null);
    expect(profile.id).toBe(ownerId);
    expect(profile.name).toBe('Owner User');
    expect(profile.followerCount).toBe(0);
    expect(profile.followingCount).toBe(0);
    expect(profile.isFollowedByViewer).toBe(false);
    // Email / role / emailVerified must NOT leak on the public view
    expect(profile).not.toHaveProperty('email');
    expect(profile).not.toHaveProperty('role');
    expect(profile).not.toHaveProperty('emailVerified');
  });

  it('returns public fields for authenticated non-owner when profile is public', async () => {
    const profile = await getPublicProfile(ownerId, viewerId);
    expect(profile.id).toBe(ownerId);
    expect(profile.name).toBe('Owner User');
  });

  it('returns own profile when viewer is the owner (public)', async () => {
    const profile = await getPublicProfile(ownerId, ownerId);
    expect(profile.id).toBe(ownerId);
  });

  it('throws NotFound (not Forbidden) for anonymous viewer on private profile', async () => {
    await updateProfile(ownerId, { profileVisibility: 'private' });
    await expect(getPublicProfile(ownerId, null)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws NotFound for a different signed-in user on private profile', async () => {
    await updateProfile(ownerId, { profileVisibility: 'private' });
    await expect(getPublicProfile(ownerId, viewerId)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('returns own private profile when viewer is the owner', async () => {
    await updateProfile(ownerId, { profileVisibility: 'private' });
    const profile = await getPublicProfile(ownerId, ownerId);
    expect(profile.id).toBe(ownerId);
    expect(profile.name).toBe('Owner User');
  });

  it('throws NotFound for a genuinely missing user id (same shape as private)', async () => {
    await expect(
      getPublicProfile('00000000-0000-0000-0000-000000000000', viewerId),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('round-trips visibility via updateProfile', async () => {
    await updateProfile(ownerId, { profileVisibility: 'private' });
    await expect(getPublicProfile(ownerId, null)).rejects.toBeInstanceOf(NotFoundError);

    await updateProfile(ownerId, { profileVisibility: 'public' });
    const profile = await getPublicProfile(ownerId, null);
    expect(profile.id).toBe(ownerId);
  });
});
