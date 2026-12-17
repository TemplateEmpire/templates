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
import { follow } from '@/services/follow.service';
import { createPost } from '@/services/post.service';
import { likePost, unlikePost } from '@/services/like.service';
import { createComment } from '@/services/comment.service';
import { listNotifications } from '@/services/notification.service';

describe('social notifications wiring', () => {
  let alice: string;
  let bob: string;
  let carol: string;

  beforeEach(async () => {
    await db.delete(schema.notifications);
    await db.delete(schema.notificationPreferences);
    await db.delete(schema.postBookmarks);
    await db.delete(schema.postLikes);
    await db.delete(schema.comments);
    await db.delete(schema.posts);
    await db.delete(schema.follows);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);

    const a = await register({ email: 'alice@example.com', password: 'SecureP@ss123!', name: 'Alice' });
    const b = await register({ email: 'bob@example.com', password: 'SecureP@ss123!', name: 'Bob' });
    const c = await register({ email: 'carol@example.com', password: 'SecureP@ss123!', name: 'Carol' });
    alice = a.user.id;
    bob = b.user.id;
    carol = c.user.id;
  });

  it('follow emits a social_follow notification to the followee', async () => {
    await follow(bob, alice);
    const { items } = await listNotifications(alice, false, 50);
    expect(items).toHaveLength(1);
    expect(items[0]?.type).toBe('social_follow');
    expect(items[0]?.title).toContain('Bob');
    expect(items[0]?.actionUrl).toBe(`/users/${bob}`);
  });

  it('idempotent follow does not create duplicate notifications', async () => {
    await follow(bob, alice);
    await follow(bob, alice);
    const { items } = await listNotifications(alice, false, 50);
    expect(items).toHaveLength(1);
  });

  it('like emits a social_like notification to the post author', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await likePost(bob, post.id);

    const { items } = await listNotifications(alice, false, 50);
    expect(items).toHaveLength(1);
    expect(items[0]?.type).toBe('social_like');
    expect(items[0]?.title).toContain('Bob');
    expect(items[0]?.actionUrl).toBe(`/posts/${post.id}`);
  });

  it('self-like does NOT create a notification', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await likePost(alice, post.id);

    const { items } = await listNotifications(alice, false, 50);
    expect(items).toHaveLength(0);
  });

  it('idempotent like does not create duplicate notifications', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await likePost(bob, post.id);
    await likePost(bob, post.id);

    const { items } = await listNotifications(alice, false, 50);
    expect(items).toHaveLength(1);
  });

  it('unlike + re-like creates two notification rows (each fresh like notifies)', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await likePost(bob, post.id);
    await unlikePost(bob, post.id);
    await likePost(bob, post.id);

    const { items } = await listNotifications(alice, false, 50);
    expect(items).toHaveLength(2);
  });

  it('top-level comment notifies the post author', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await createComment(bob, post.id, { content: 'nice' });

    const { items } = await listNotifications(alice, false, 50);
    expect(items).toHaveLength(1);
    expect(items[0]?.type).toBe('social_comment');
    expect(items[0]?.body).toBe('nice');
  });

  it('reply notifies the parent comment author, NOT the post author', async () => {
    const post = await createPost(alice, { content: 'hi' });
    const top = await createComment(bob, post.id, { content: 'top' });
    await createComment(carol, post.id, { content: 'reply', parentId: top.id });

    const aliceInbox = await listNotifications(alice, false, 50);
    const bobInbox = await listNotifications(bob, false, 50);

    // Alice got the top-level comment notif; no reply notif (she's not parent author)
    expect(aliceInbox.items).toHaveLength(1);
    expect(aliceInbox.items[0]?.type).toBe('social_comment');

    // Bob got the reply notif
    expect(bobInbox.items).toHaveLength(1);
    expect(bobInbox.items[0]?.type).toBe('social_reply');
  });

  it('self-comment does not notify self', async () => {
    const post = await createPost(alice, { content: 'hi' });
    await createComment(alice, post.id, { content: 'own reply' });

    const { items } = await listNotifications(alice, false, 50);
    expect(items).toHaveLength(0);
  });

  it('inAppEnabled=false suppresses the notification', async () => {
    await db.insert(schema.notificationPreferences).values({
      id: '11111111-1111-1111-1111-111111111111',
      userId: alice,
      notificationType: 'social_follow',
      emailEnabled: true,
      inAppEnabled: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await follow(bob, alice);

    const { items } = await listNotifications(alice, false, 50);
    expect(items).toHaveLength(0);
  });

  it('absent preference row defaults to on (notification is delivered)', async () => {
    // No preference rows exist for alice — confirm default-on behaviour.
    const post = await createPost(alice, { content: 'hi' });
    await likePost(bob, post.id);

    const { items } = await listNotifications(alice, false, 50);
    expect(items).toHaveLength(1);
    expect(items[0]?.type).toBe('social_like');
  });
});
