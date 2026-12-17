import { and, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { blockedUsers, follows, postHashtags, posts, users } from '@/lib/db/schema';

interface LinkPreview {
  url: string;
  title: string | null;
  description: string | null;
  imageUrl: string | null;
}

/**
 * Social / Community hashtag extraction + search.
 *
 * Extraction rules:
 *   - Match `#` followed by 1–64 alphanumeric / underscore / hyphen chars.
 *   - Must start with a letter, digit, or underscore (rejects '#-tag', '#--').
 *   - Must not be preceded by a word character (so 'foo#bar' → no tag; the `#`
 *     inside a URL fragment like 'https://x.com/y#hash' is deliberately
 *     excluded by the preceding-char check).
 *   - Normalized to lowercase. Dedup within a post.
 *
 * The regex uses a negative lookbehind to skip any `#` that is preceded by a
 * word character. JS supports lookbehind since ES2018; Node has it since 10.
 */
const HASHTAG_RE = /(?<![\w])#([A-Za-z0-9_][\w-]{0,63})/g;

export function extractHashtags(content: string): string[] {
  const seen = new Set<string>();
  for (const match of content.matchAll(HASHTAG_RE)) {
    const raw = match[1];
    if (!raw) continue;
    const tag = raw.toLowerCase();
    // Reject all-hyphens / all-underscores as noise.
    if (!/[a-z0-9]/.test(tag)) continue;
    seen.add(tag);
  }
  return [...seen];
}

/**
 * Rewrite the set of hashtags for a post to match its current content.
 * Called inside the transaction of createPost / updatePost. Deletes stale
 * rows and inserts new ones — a full replace so there's no per-tag diff
 * accounting to maintain.
 */
export async function syncPostHashtags(postId: string, content: string): Promise<void> {
  const tags = extractHashtags(content);

  // Always start fresh. This is a 2-query pattern per post write; the
  // composite PK avoids duplicate-key races even if two workers race.
  await db.delete(postHashtags).where(eq(postHashtags.postId, postId));

  if (tags.length === 0) return;

  const now = new Date().toISOString();
  await db
    .insert(postHashtags)
    .values(tags.map((tag) => ({ postId, tag, createdAt: now })))
    .onConflictDoNothing({ target: [postHashtags.postId, postHashtags.tag] });
}

export interface TaggedPostRow {
  id: string;
  authorId: string;
  content: string;
  visibility: string;
  imageUrl: string | null;
  linkPreview: LinkPreview | null;
  createdAt: string;
  updatedAt: string;
}

export interface TagPage {
  posts: TaggedPostRow[];
  nextCursor: string | null;
}

interface ListOptions {
  limit?: number;
  cursor?: string | null;
}

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 20;

function clampLimit(limit: number | undefined): number {
  if (!limit || limit <= 0) return DEFAULT_LIMIT;
  return Math.min(limit, MAX_LIMIT);
}

/**
 * Lists posts tagged with the given hashtag, applying the same
 * profile+post-visibility matrix as the Explore / user post-history flows:
 *   - The author's profile must be public OR the viewer must be the author
 *     OR a follower.
 *   - Public posts visible to all of the above; followers-only posts only
 *     to authors + followers.
 *
 * Returned rows are deliberately unenriched (no likeCount/isLiked/isBookmarked)
 * — post.service.enrichPostRows is the route-layer join. This keeps the
 * service boundary clean for callers that want raw rows (e.g. server-side
 * rendering a tag page).
 */
export async function listPostsByHashtag(
  tag: string,
  viewerId: string | null,
  options: ListOptions = {},
): Promise<TagPage> {
  const normalized = tag.toLowerCase();
  const limit = clampLimit(options.limit);
  const cursor = options.cursor ?? null;

  const visibilityCondition = viewerId === null
    ? sql`(${users.profileVisibility} = 'public' AND ${posts.visibility} = 'public')`
    : sql`(
        ${posts.authorId} = ${viewerId}
        OR (
          (${users.profileVisibility} = 'public' AND ${posts.visibility} = 'public')
          OR ${posts.authorId} IN (
            SELECT ${follows.followeeId} FROM ${follows}
            WHERE ${follows.followerId} = ${viewerId}
          )
        )
      )`;
  const blockCondition = viewerId === null
    ? undefined
    : sql`${posts.authorId} NOT IN (
        SELECT ${blockedUsers.blockedId} FROM ${blockedUsers} WHERE ${blockedUsers.blockerId} = ${viewerId}
        UNION
        SELECT ${blockedUsers.blockerId} FROM ${blockedUsers} WHERE ${blockedUsers.blockedId} = ${viewerId}
      )`;

  const conditions = [
    eq(postHashtags.tag, normalized),
    isNull(posts.deletedAt),
    visibilityCondition,
  ];
  if (blockCondition) conditions.push(blockCondition);
  if (cursor) conditions.push(sql`${posts.createdAt} < ${cursor}`);

  const rows = await db
    .select({
      id: posts.id,
      authorId: posts.authorId,
      content: posts.content,
      visibility: posts.visibility,
      imageUrl: posts.imageUrl,
      linkPreview: posts.linkPreview,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
    })
    .from(postHashtags)
    .innerJoin(posts, eq(posts.id, postHashtags.postId))
    .innerJoin(users, eq(users.id, posts.authorId))
    .where(and(...conditions))
    .orderBy(desc(posts.createdAt))
    .limit(limit + 1);

  const nextCursor = rows.length > limit ? (rows[limit - 1]?.createdAt ?? null) : null;
  return {
    posts: rows.slice(0, limit) as TaggedPostRow[],
    nextCursor,
  };
}

/**
 * Returns the tags used by a batch of post ids. For surfacing on the UI
 * alongside the post body. Anon viewers still get the list — tags are never
 * private metadata (the post either is or isn't visible).
 */
export async function getHashtagsForPosts(
  postIds: string[],
): Promise<Map<string, string[]>> {
  const result = new Map<string, string[]>();
  if (postIds.length === 0) return result;
  const rows = await db
    .select({ postId: postHashtags.postId, tag: postHashtags.tag })
    .from(postHashtags)
    .where(inArray(postHashtags.postId, postIds));
  for (const r of rows) {
    const list = result.get(r.postId) ?? [];
    list.push(r.tag);
    result.set(r.postId, list);
  }
  return result;
}
