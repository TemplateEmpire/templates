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
import { updateProfile } from '@/services/user.service';
import { createPost, deletePost, getPost, updatePost } from '@/services/post.service';
import {
  extractHashtags,
  listPostsByHashtag,
  getHashtagsForPosts,
} from '@/services/hashtag.service';

describe('hashtag extraction', () => {
  it('extracts simple tags', () => {
    expect(extractHashtags('hello #world')).toEqual(['world']);
  });

  it('normalizes to lowercase', () => {
    expect(extractHashtags('#World #WORLD')).toEqual(['world']);
  });

  it('dedupes within a post', () => {
    expect(extractHashtags('#a #a #b #a')).toEqual(['a', 'b']);
  });

  it('supports underscores and hyphens but tag must start with alnum/underscore', () => {
    expect(extractHashtags('#foo_bar #bar-baz').sort()).toEqual(['bar-baz', 'foo_bar']);
    expect(extractHashtags('#-leadinghyphen')).toEqual([]);
  });

  it('rejects tags embedded inside words (foo#bar)', () => {
    expect(extractHashtags('foo#bar')).toEqual([]);
  });

  it('ignores URL fragments', () => {
    expect(extractHashtags('see https://example.com/page#section for details')).toEqual([]);
  });

  it('caps tag at 64 chars via regex', () => {
    const longTag = 'a'.repeat(100);
    const extracted = extractHashtags(`#${longTag}`);
    expect(extracted).toHaveLength(1);
    expect(extracted[0]?.length).toBeLessThanOrEqual(64);
  });

  it('handles adjacent non-word characters', () => {
    expect(extractHashtags('ok!#tag.')).toEqual(['tag']);
    expect(extractHashtags('(#one) and [#two]').sort()).toEqual(['one', 'two']);
  });
});

describe('hashtag index + search', () => {
  let alice: string;
  let bob: string;
  let carol: string;

  beforeEach(async () => {
    await db.delete(schema.postHashtags);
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

  it('createPost indexes hashtags and returns them on the summary', async () => {
    const post = await createPost(alice, { content: 'hello #world #greeting' });
    expect(post.hashtags.sort()).toEqual(['greeting', 'world']);
  });

  it('updatePost re-syncs hashtags when content changes', async () => {
    const post = await createPost(alice, { content: 'first pass #old' });
    const updated = await updatePost(alice, post.id, { content: 'second pass #new #shiny' });
    expect(updated.hashtags.sort()).toEqual(['new', 'shiny']);

    // Index check: no residual #old row
    const map = await getHashtagsForPosts([post.id]);
    expect(map.get(post.id)?.sort()).toEqual(['new', 'shiny']);
  });

  it('updatePost without content change leaves hashtags intact', async () => {
    const post = await createPost(alice, { content: 'hi #keeper' });
    const updated = await updatePost(alice, post.id, { visibility: 'followers' });
    expect(updated.hashtags).toEqual(['keeper']);
  });

  it('listPostsByHashtag returns public posts only for anonymous viewers', async () => {
    await createPost(alice, { content: 'hi #ping' });
    await createPost(bob, { content: 'hey #ping', visibility: 'followers' });

    const page = await listPostsByHashtag('ping', null);
    expect(page.posts).toHaveLength(1);
    expect(page.posts[0]?.authorId).toBe(alice);
  });

  it('listPostsByHashtag includes followers-only posts for followers', async () => {
    await follow(carol, bob);
    await createPost(alice, { content: 'open #ping' });
    await createPost(bob, { content: 'inner #ping', visibility: 'followers' });

    const page = await listPostsByHashtag('ping', carol);
    expect(page.posts).toHaveLength(2);
  });

  it('excludes posts from private authors for non-follower viewers', async () => {
    await updateProfile(alice, { profileVisibility: 'private' });
    await createPost(alice, { content: 'secret #ping' });
    await createPost(bob, { content: 'open #ping' });

    const page = await listPostsByHashtag('ping', carol);
    expect(page.posts).toHaveLength(1);
    expect(page.posts[0]?.authorId).toBe(bob);
  });

  it('case-insensitive lookup via normalized tag', async () => {
    await createPost(alice, { content: 'hi #Foo' });
    const page = await listPostsByHashtag('FOO', null);
    expect(page.posts).toHaveLength(1);
  });

  it('cursor pagination on tag index', async () => {
    const p1 = await createPost(alice, { content: '1 #c' });
    await new Promise((resolve) => setTimeout(resolve, 10));
    const p2 = await createPost(alice, { content: '2 #c' });
    await new Promise((resolve) => setTimeout(resolve, 10));
    const p3 = await createPost(alice, { content: '3 #c' });

    const first = await listPostsByHashtag('c', null, { limit: 2 });
    expect(first.posts.map((p) => p.id)).toEqual([p3.id, p2.id]);
    expect(first.nextCursor).toBeTruthy();

    const second = await listPostsByHashtag('c', null, { limit: 2, cursor: first.nextCursor });
    expect(second.posts.map((p) => p.id)).toEqual([p1.id]);
    expect(second.nextCursor).toBeNull();
  });

  it('getHashtagsForPosts returns map for all requested ids (empty list when no tags)', async () => {
    const tagged = await createPost(alice, { content: 'hi #x' });
    const untagged = await createPost(alice, { content: 'no tags' });

    const map = await getHashtagsForPosts([tagged.id, untagged.id]);
    expect(map.get(tagged.id)).toEqual(['x']);
    expect(map.get(untagged.id)).toBeUndefined();
  });

  it('cascade-deletes hashtag rows when post is hard-deleted', async () => {
    const { eq } = await import('drizzle-orm');
    const post = await createPost(alice, { content: 'hi #bye' });
    await db.delete(schema.posts).where(eq(schema.posts.id, post.id));
    const remaining = await db
      .select()
      .from(schema.postHashtags)
      .where(eq(schema.postHashtags.postId, post.id));
    expect(remaining).toHaveLength(0);
  });

  it('soft-delete excludes post from tag list', async () => {
    const keep = await createPost(alice, { content: 'keep #tag' });
    const kill = await createPost(alice, { content: 'kill #tag' });
    await deletePost(alice, kill.id);

    const page = await listPostsByHashtag('tag', null);
    expect(page.posts.map((p) => p.id)).toEqual([keep.id]);
  });

  it('getPost returns hashtags alongside other viewer fields', async () => {
    const post = await createPost(alice, { content: 'hi #one #two' });
    const fetched = await getPost(post.id, null);
    expect(fetched.hashtags.sort()).toEqual(['one', 'two']);
  });
});
