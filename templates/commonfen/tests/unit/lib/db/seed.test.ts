import { describe, it, expect, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { eq, isNull } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';
import { seedDatabase } from '@/lib/db/seed';
import type { AppDatabase } from '@/lib/db';

describe('seed', () => {
  let db: AppDatabase;

  beforeEach(async () => {
    const client = new PGlite();
    const pgDb = drizzle(client, { schema });
    await migrate(pgDb, { migrationsFolder: './src/lib/db/migrations' });
    db = pgDb as unknown as AppDatabase;
  });

  it('creates 8 users including admin and demo', async () => {
    await seedDatabase(db);
    const users = await db.select().from(schema.users);
    expect(users.length).toBe(8);
    expect(users.find((u) => u.email === 'admin@example.com')).toBeDefined();
    expect(users.find((u) => u.email === 'demo@example.com')).toBeDefined();
  });

  it('sets correct roles', async () => {
    await seedDatabase(db);
    const [admin] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'admin@example.com'))
      .limit(1);
    expect(admin?.role).toBe('admin');

    const regularUsers = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.role, 'user'));
    expect(regularUsers.length).toBe(7);
  });

  // Plans / subscription seeding is absent in Social / Community — billing is SaaS Starter-only
  // per spec §04_base-features.

  it('seeds 15 posts across multiple users', async () => {
    await seedDatabase(db);
    const posts = await db.select().from(schema.posts).where(isNull(schema.posts.deletedAt));
    expect(posts.length).toBe(15);
  });

  it('seeds posts with hashtags', async () => {
    await seedDatabase(db);
    const tags = await db.select().from(schema.postHashtags);
    expect(tags.length).toBeGreaterThan(10);
    const tagValues = tags.map((t) => t.tag);
    expect(tagValues).toContain('design');
    expect(tagValues).toContain('community');
    expect(tagValues).toContain('ux');
  });

  it('seeds follow relationships', async () => {
    await seedDatabase(db);
    const f = await db.select().from(schema.follows);
    expect(f.length).toBeGreaterThanOrEqual(10);
  });

  it('demo user follows multiple people', async () => {
    await seedDatabase(db);
    const [demo] = await db
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.email, 'demo@example.com'))
      .limit(1);
    expect(demo).toBeDefined();
    const f = await db
      .select()
      .from(schema.follows)
      .where(eq(schema.follows.followerId, demo!.id));
    expect(f.length).toBeGreaterThanOrEqual(4);
  });

  it('seeds post likes', async () => {
    await seedDatabase(db);
    const likes = await db.select().from(schema.postLikes);
    expect(likes.length).toBeGreaterThanOrEqual(20);
  });

  it('seeds comments with replies', async () => {
    await seedDatabase(db);
    const allComments = await db.select().from(schema.comments);
    expect(allComments.length).toBeGreaterThanOrEqual(5);
    const replies = allComments.filter((c) => c.parentId !== null);
    expect(replies.length).toBeGreaterThanOrEqual(1);
  });

  it('seeds bookmarks for demo user', async () => {
    await seedDatabase(db);
    const [demo] = await db
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.email, 'demo@example.com'))
      .limit(1);
    const bookmarks = await db
      .select()
      .from(schema.postBookmarks)
      .where(eq(schema.postBookmarks.userId, demo!.id));
    expect(bookmarks.length).toBeGreaterThanOrEqual(3);
  });

  it('seeds social notification preferences', async () => {
    await seedDatabase(db);
    const prefs = await db.select().from(schema.notificationPreferences);
    // 6 non-admin users × 4 social types
    expect(prefs.length).toBeGreaterThanOrEqual(20);
    const types = [...new Set(prefs.map((p) => p.notificationType))];
    expect(types).toContain('social_follow');
    expect(types).toContain('social_like');
    expect(types).toContain('social_comment');
    expect(types).toContain('social_reply');
  });

  it('seeds in-app notifications for demo user', async () => {
    await seedDatabase(db);
    const [demo] = await db
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.email, 'demo@example.com'))
      .limit(1);
    const notifs = await db
      .select()
      .from(schema.notifications)
      .where(eq(schema.notifications.userId, demo!.id));
    expect(notifs.length).toBeGreaterThanOrEqual(5);
    const unread = notifs.filter((n) => n.readAt === null);
    const read = notifs.filter((n) => n.readAt !== null);
    expect(unread.length).toBeGreaterThan(0);
    expect(read.length).toBeGreaterThan(0);
  });

  it('seed is idempotent (second call is a no-op)', async () => {
    await seedDatabase(db);
    const countBefore = (await db.select().from(schema.users)).length;
    await seedDatabase(db);
    const countAfter = (await db.select().from(schema.users)).length;
    expect(countAfter).toBe(countBefore);
  });

  it('private profile user is seeded correctly', async () => {
    await seedDatabase(db);
    const privateUser = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'casey@example.com'))
      .limit(1);
    expect(privateUser[0]?.profileVisibility).toBe('private');
  });
});
