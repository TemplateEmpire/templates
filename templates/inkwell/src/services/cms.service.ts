import { createHash } from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { and, asc, count, desc, eq, inArray, like, lte, ne, or, sql, type SQL } from 'drizzle-orm';
import { db } from '@/lib/db';
import { sendCommentNotification } from '@/lib/cms/comment-email';
import {
  cmsCategories,
  cmsComments,
  cmsMediaItems,
  cmsPosts,
  cmsPostRevisions,
  cmsPostTags,
  cmsPostViews,
  cmsTags,
  uploads,
  users,
} from '@/lib/db/schema';
import { NotFoundError } from '@/lib/errors';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;
const WORDS_PER_MINUTE = 200;

export type CmsPostStatus = 'draft' | 'published' | 'archived';
export type CmsContentType = 'post' | 'page';
export type CmsCommentStatus = 'pending' | 'approved' | 'rejected';

export interface TocItem {
  level: number;
  text: string;
  slug: string;
}

export interface CmsCategoryRecord {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  description: string | null;
}

export interface CmsTagRecord {
  id: string;
  name: string;
  slug: string;
}

export interface CmsMediaAssetRecord {
  id: string;
  uploadId: string;
  url: string;
  filename: string;
  mimeType: string;
  altText: string | null;
  caption: string | null;
  storageKey: string;
  storageProvider: string;
}

export interface CmsMediaLibraryRecord extends CmsMediaAssetRecord {
  size: number;
  createdAt: string;
}

export interface CmsPostRecord {
  id: string;
  type: string;
  authorId: string | null;
  authorName?: string | null;
  categoryId: string | null;
  category?: CmsCategoryRecord | null;
  tags: CmsTagRecord[];
  featuredImageUploadId: string | null;
  ogImageUploadId: string | null;
  featuredImage: CmsMediaAssetRecord | null;
  ogImage: CmsMediaAssetRecord | null;
  title: string;
  slug: string;
  excerpt: string | null;
  bodyMarkdown: string;
  bodyHtml: string | null;
  status: string;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  readingTimeMinutes: number;
  tableOfContents: TocItem[];
  scheduledAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CmsCommentRecord {
  id: string;
  postId: string;
  postTitle?: string;
  postSlug?: string;
  userId: string | null;
  displayName: string;
  body: string;
  status: CmsCommentStatus;
  moderatedBy: string | null;
  moderatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CreateCategoryInput {
  name: string;
  slug?: string;
  parentId?: string | null;
  description?: string | null;
}

interface CreateTagInput {
  name: string;
  slug?: string;
}

interface CreatePostDraftInput {
  authorId: string;
  type?: CmsContentType;
  title: string;
  slug?: string;
  excerpt?: string | null;
  bodyMarkdown: string;
  bodyHtml?: string | null;
  categoryId?: string | null;
  tagIds?: string[];
  featuredImageUploadId?: string | null;
  ogImageUploadId?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  canonicalUrl?: string | null;
  scheduledAt?: string | null;
}

interface UpdatePostInput {
  postId: string;
  editorId: string;
  title: string;
  bodyMarkdown: string;
  bodyHtml?: string | null;
  excerpt?: string | null;
  categoryId?: string | null;
  tagIds?: string[];
  featuredImageUploadId?: string | null;
  ogImageUploadId?: string | null;
}

interface PublishPostInput {
  postId: string;
  editorId: string;
  publishedAt?: string;
}

interface ArchivePostInput {
  postId: string;
  editorId: string;
}

interface ListPostsInput {
  status?: CmsPostStatus;
  type?: CmsContentType;
  search?: string;
  categoryId?: string;
  tagId?: string;
  limit?: number;
  offset?: number;
}

interface CreateCommentInput {
  postId: string;
  userId?: string | null;
  displayName: string;
  email?: string | null;
  body: string;
  createdAt?: string;
}

interface ModerateCommentInput {
  commentId: string;
  moderatorId: string;
  status: Exclude<CmsCommentStatus, 'pending'>;
  moderatedAt?: string;
}

export async function createCategory(input: CreateCategoryInput): Promise<CmsCategoryRecord> {
  const now = new Date().toISOString();
  const row = {
    id: uuidv4(),
    parentId: input.parentId ?? null,
    name: input.name.trim(),
    slug: await ensureUniqueCategorySlug(input.slug ?? input.name),
    description: input.description ?? null,
    createdAt: now,
    updatedAt: now,
  };
  const [created] = await db.insert(cmsCategories).values(row).returning();
  return toCategory(created!);
}

export async function createTag(input: CreateTagInput): Promise<CmsTagRecord> {
  const now = new Date().toISOString();
  const row = {
    id: uuidv4(),
    name: input.name.trim(),
    slug: await ensureUniqueTagSlug(input.slug ?? input.name),
    createdAt: now,
    updatedAt: now,
  };
  const [created] = await db.insert(cmsTags).values(row).returning();
  return toTag(created!);
}

export async function listCategories(): Promise<{ items: CmsCategoryRecord[] }> {
  const rows = await db
    .select()
    .from(cmsCategories)
    .orderBy(cmsCategories.name, cmsCategories.id);
  return { items: rows.map(toCategory) };
}

export async function listTags(): Promise<{ items: CmsTagRecord[] }> {
  const rows = await db.select().from(cmsTags).orderBy(cmsTags.name, cmsTags.id);
  return { items: rows.map(toTag) };
}

export async function createPostDraft(input: CreatePostDraftInput): Promise<CmsPostRecord> {
  const now = new Date().toISOString();
  const toc = extractTableOfContents(input.bodyMarkdown);
  const row = {
    id: uuidv4(),
    type: input.type ?? 'post',
    authorId: input.authorId,
    categoryId: input.categoryId ?? null,
    featuredImageUploadId: input.featuredImageUploadId ?? null,
    title: input.title.trim(),
    slug: await ensureUniquePostSlug(input.slug ?? input.title),
    excerpt: input.excerpt ?? null,
    bodyMarkdown: input.bodyMarkdown,
    bodyHtml: input.bodyHtml ?? null,
    status: 'draft',
    seoTitle: input.seoTitle ?? null,
    seoDescription: input.seoDescription ?? null,
    canonicalUrl: input.canonicalUrl ?? null,
    ogImageUploadId: input.ogImageUploadId ?? null,
    readingTimeMinutes: estimateReadingTime(input.bodyMarkdown),
    tableOfContents: toc,
    scheduledAt: input.scheduledAt ?? null,
    publishedAt: null,
    archivedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  await db.transaction(async (tx) => {
    await tx.insert(cmsPosts).values(row);
    if (input.tagIds?.length) {
      await tx.insert(cmsPostTags).values(
        input.tagIds.map((tagId) => ({ postId: row.id, tagId })),
      );
    }
  });

  const post = await getPostById(row.id);
  if (!post) throw new NotFoundError('Post', row.id);
  return post;
}

export async function updatePostContent(input: UpdatePostInput): Promise<CmsPostRecord> {
  const existing = await getRequiredPost(input.postId);
  const now = new Date().toISOString();
  const nextSlug = await ensureUniquePostSlug(input.title, input.postId);

  await db.transaction(async (tx) => {
    const [revisionCount] = await tx
      .select({ value: count(cmsPostRevisions.id) })
      .from(cmsPostRevisions)
      .where(eq(cmsPostRevisions.postId, input.postId));

    await tx.insert(cmsPostRevisions).values({
      id: uuidv4(),
      postId: existing.id,
      editorId: input.editorId,
      version: Number(revisionCount?.value ?? 0) + 1,
      title: existing.title,
      slug: existing.slug,
      bodyMarkdown: existing.bodyMarkdown,
      bodyHtml: existing.bodyHtml,
      status: existing.status,
      snapshot: {
        excerpt: existing.excerpt,
        featuredImageUploadId: existing.featuredImageUploadId,
        ogImageUploadId: existing.ogImageUploadId,
        seoTitle: existing.seoTitle,
        seoDescription: existing.seoDescription,
        tableOfContents: existing.tableOfContents,
      },
      createdAt: now,
    });

    await tx
      .update(cmsPosts)
      .set({
        title: input.title.trim(),
        slug: nextSlug,
        categoryId: input.categoryId ?? existing.categoryId,
        featuredImageUploadId: input.featuredImageUploadId === undefined
          ? existing.featuredImageUploadId
          : input.featuredImageUploadId,
        ogImageUploadId: input.ogImageUploadId === undefined
          ? existing.ogImageUploadId
          : input.ogImageUploadId,
        bodyMarkdown: input.bodyMarkdown,
        bodyHtml: input.bodyHtml ?? null,
        excerpt: input.excerpt ?? existing.excerpt,
        readingTimeMinutes: estimateReadingTime(input.bodyMarkdown),
        tableOfContents: extractTableOfContents(input.bodyMarkdown),
        updatedAt: now,
      })
      .where(eq(cmsPosts.id, input.postId));

    if (input.tagIds) {
      await tx.delete(cmsPostTags).where(eq(cmsPostTags.postId, input.postId));
      if (input.tagIds.length) {
        await tx.insert(cmsPostTags).values(
          input.tagIds.map((tagId) => ({ postId: input.postId, tagId })),
        );
      }
    }
  });

  const updated = await getPostById(input.postId);
  if (!updated) throw new NotFoundError('Post', input.postId);
  return updated;
}

export async function publishPost(input: PublishPostInput): Promise<CmsPostRecord> {
  const publishedAt = input.publishedAt ?? new Date().toISOString();
  await db
    .update(cmsPosts)
    .set({
      status: 'published',
      publishedAt,
      scheduledAt: publishedAt,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(cmsPosts.id, input.postId));

  const post = await getPostById(input.postId);
  if (!post) throw new NotFoundError('Post', input.postId);
  return post;
}

export async function archivePost(input: ArchivePostInput): Promise<CmsPostRecord> {
  const now = new Date().toISOString();
  await db
    .update(cmsPosts)
    .set({
      status: 'archived',
      archivedAt: now,
      updatedAt: now,
    })
    .where(eq(cmsPosts.id, input.postId));

  const post = await getPostById(input.postId);
  if (!post) throw new NotFoundError('Post', input.postId);
  return post;
}

export async function getPublishedPostBySlug(slug: string): Promise<CmsPostRecord | null> {
  return getPublishedContentBySlug(slug, 'post');
}

export async function getPublishedPageBySlug(slug: string): Promise<CmsPostRecord | null> {
  return getPublishedContentBySlug(slug, 'page');
}

async function getPublishedContentBySlug(
  slug: string,
  type: CmsContentType,
): Promise<CmsPostRecord | null> {
  const [row] = await db
    .select({ id: cmsPosts.id })
    .from(cmsPosts)
    .where(
      and(
        eq(cmsPosts.slug, slug),
        eq(cmsPosts.type, type),
        eq(cmsPosts.status, 'published'),
        lte(cmsPosts.publishedAt, new Date().toISOString()),
      ),
    )
    .limit(1);

  return row ? getPostById(row.id) : null;
}

export async function getPostRevisions(postId: string) {
  return db
    .select()
    .from(cmsPostRevisions)
    .where(eq(cmsPostRevisions.postId, postId))
    .orderBy(desc(cmsPostRevisions.createdAt), desc(cmsPostRevisions.id));
}

export async function getCmsPostById(postId: string): Promise<CmsPostRecord | null> {
  return getPostById(postId);
}

export async function listPosts(input: ListPostsInput = {}) {
  const limit = clampLimit(input.limit);
  const conditions: SQL[] = [];
  if (input.status) conditions.push(eq(cmsPosts.status, input.status));
  if (input.type) conditions.push(eq(cmsPosts.type, input.type));
  if (input.categoryId) conditions.push(eq(cmsPosts.categoryId, input.categoryId));
  if (input.search?.trim()) {
    const term = `%${input.search.trim().toLowerCase()}%`;
    conditions.push(
      or(
        sql`lower(${cmsPosts.title}) like ${term}`,
        sql`lower(${cmsPosts.bodyMarkdown}) like ${term}`,
        sql`lower(coalesce(${cmsPosts.excerpt}, '')) like ${term}`,
      )!,
    );
  }
  if (input.tagId) {
    const tagged = await db
      .select({ postId: cmsPostTags.postId })
      .from(cmsPostTags)
      .where(eq(cmsPostTags.tagId, input.tagId));
    const ids = tagged.map((row) => row.postId);
    if (ids.length === 0) return { items: [], hasMore: false };
    conditions.push(inArray(cmsPosts.id, ids));
  }

  const rows = await db
    .select({ id: cmsPosts.id })
    .from(cmsPosts)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(cmsPosts.updatedAt), desc(cmsPosts.id))
    .offset(clampOffset(input.offset))
    .limit(limit + 1);

  const items = await hydratePosts(rows.slice(0, limit).map((row) => row.id));
  return { items, hasMore: rows.length > limit };
}

export async function listPublishedPosts(input: { limit?: number; offset?: number } = {}) {
  return listPublishedContent('post', input);
}

export async function listPublishedPages(input: { limit?: number; offset?: number } = {}) {
  return listPublishedContent('page', input);
}

async function listPublishedContent(type: CmsContentType, input: { limit?: number; offset?: number } = {}) {
  const limit = clampLimit(input.limit);
  const rows = await db
    .select({ id: cmsPosts.id })
    .from(cmsPosts)
    .where(
      and(
        eq(cmsPosts.type, type),
        eq(cmsPosts.status, 'published'),
        lte(cmsPosts.publishedAt, new Date().toISOString()),
      ),
    )
    .orderBy(desc(cmsPosts.publishedAt), desc(cmsPosts.id))
    .offset(clampOffset(input.offset))
    .limit(limit + 1);

  const items = await hydratePosts(rows.slice(0, limit).map((row) => row.id));
  return { items, hasMore: rows.length > limit };
}

export async function listRelatedPublishedPosts(input: {
  postId: string;
  categoryId?: string | null;
  tagIds?: string[];
  limit?: number;
}): Promise<{ items: CmsPostRecord[] }> {
  const limit = clampLimit(input.limit ?? 3);
  const now = new Date().toISOString();
  const scores = new Map<string, number>();

  if (input.categoryId) {
    const categoryRows = await db
      .select({ id: cmsPosts.id })
      .from(cmsPosts)
      .where(
        and(
          ne(cmsPosts.id, input.postId),
          eq(cmsPosts.type, 'post'),
          eq(cmsPosts.status, 'published'),
          eq(cmsPosts.categoryId, input.categoryId),
          lte(cmsPosts.publishedAt, now),
        ),
      )
      .orderBy(desc(cmsPosts.publishedAt), desc(cmsPosts.id))
      .limit(limit * 3);

    for (const row of categoryRows) {
      scores.set(row.id, (scores.get(row.id) ?? 0) + 2);
    }
  }

  if (input.tagIds?.length) {
    const tagRows = await db
      .select({
        id: cmsPostTags.postId,
        matches: count(cmsPostTags.tagId),
      })
      .from(cmsPostTags)
      .innerJoin(cmsPosts, eq(cmsPostTags.postId, cmsPosts.id))
      .where(
        and(
          ne(cmsPostTags.postId, input.postId),
          inArray(cmsPostTags.tagId, input.tagIds),
          eq(cmsPosts.type, 'post'),
          eq(cmsPosts.status, 'published'),
          lte(cmsPosts.publishedAt, now),
        ),
      )
      .groupBy(cmsPostTags.postId)
      .limit(limit * 3);

    for (const row of tagRows) {
      scores.set(row.id, (scores.get(row.id) ?? 0) + Number(row.matches));
    }
  }

  const rankedIds = Array.from(scores)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([id]) => id);

  return { items: await hydratePosts(rankedIds) };
}

export async function createComment(input: CreateCommentInput): Promise<CmsCommentRecord> {
  const post = await getRequiredPost(input.postId);
  if (post.status !== 'published' || (post.publishedAt && post.publishedAt > new Date().toISOString())) {
    throw new NotFoundError('Post', input.postId);
  }

  const now = input.createdAt ?? new Date().toISOString();
  const [created] = await db
    .insert(cmsComments)
    .values({
      id: uuidv4(),
      postId: input.postId,
      userId: input.userId ?? null,
      displayName: input.displayName.trim(),
      emailHash: hashOptional(input.email?.trim().toLowerCase()),
      body: input.body.trim(),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  if (!created) throw new NotFoundError('Comment', input.postId);
  await notifyAuthorOfComment(post, created.displayName, created.body);
  return toComment(created);
}

export async function listApprovedComments(postId: string): Promise<CmsCommentRecord[]> {
  const rows = await db
    .select()
    .from(cmsComments)
    .where(and(eq(cmsComments.postId, postId), eq(cmsComments.status, 'approved')))
    .orderBy(asc(cmsComments.createdAt), asc(cmsComments.id));

  return rows.map(toComment);
}

export async function listCommentsForModeration(input: {
  status?: CmsCommentStatus;
  limit?: number;
} = {}): Promise<{ items: CmsCommentRecord[] }> {
  const limit = clampLimit(input.limit);
  const rows = await db
    .select({
      id: cmsComments.id,
      postId: cmsComments.postId,
      postTitle: cmsPosts.title,
      postSlug: cmsPosts.slug,
      userId: cmsComments.userId,
      displayName: cmsComments.displayName,
      body: cmsComments.body,
      status: cmsComments.status,
      moderatedBy: cmsComments.moderatedBy,
      moderatedAt: cmsComments.moderatedAt,
      createdAt: cmsComments.createdAt,
      updatedAt: cmsComments.updatedAt,
    })
    .from(cmsComments)
    .innerJoin(cmsPosts, eq(cmsComments.postId, cmsPosts.id))
    .where(input.status ? eq(cmsComments.status, input.status) : undefined)
    .orderBy(desc(cmsComments.createdAt), desc(cmsComments.id))
    .limit(limit);

  return { items: rows.map(toComment) };
}

export async function moderateComment(input: ModerateCommentInput): Promise<CmsCommentRecord> {
  const now = input.moderatedAt ?? new Date().toISOString();
  const [updated] = await db
    .update(cmsComments)
    .set({
      status: input.status,
      moderatedBy: input.moderatorId,
      moderatedAt: now,
      updatedAt: now,
    })
    .where(eq(cmsComments.id, input.commentId))
    .returning();

  if (!updated) throw new NotFoundError('Comment', input.commentId);
  return toComment(updated);
}

export async function deleteComment(commentId: string): Promise<void> {
  await db.delete(cmsComments).where(eq(cmsComments.id, commentId));
}

export async function createMediaItem(input: {
  uploadId: string;
  userId: string;
  altText?: string | null;
  caption?: string | null;
}): Promise<CmsMediaLibraryRecord> {
  const [upload] = await db
    .select({ id: uploads.id })
    .from(uploads)
    .where(and(eq(uploads.id, input.uploadId), eq(uploads.userId, input.userId)))
    .limit(1);
  if (!upload) throw new NotFoundError('Upload', input.uploadId);

  const now = new Date().toISOString();
  const [created] = await db
    .insert(cmsMediaItems)
    .values({
      id: uuidv4(),
      uploadId: input.uploadId,
      userId: input.userId,
      altText: input.altText ?? null,
      caption: input.caption ?? null,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  const item = await getAdminMediaItemById(created!.id, input.userId);
  if (!item) throw new NotFoundError('Media item', created!.id);
  return item;
}

export async function listMediaItems(input: { userId: string; limit?: number }): Promise<{ items: CmsMediaLibraryRecord[] }> {
  const limit = clampLimit(input.limit);
  const rows = await db
    .select({
      id: cmsMediaItems.id,
      uploadId: cmsMediaItems.uploadId,
      altText: cmsMediaItems.altText,
      caption: cmsMediaItems.caption,
      createdAt: cmsMediaItems.createdAt,
      filename: uploads.filename,
      mimeType: uploads.mimeType,
      size: uploads.size,
      storageKey: uploads.storageKey,
      storageProvider: uploads.storageProvider,
    })
    .from(cmsMediaItems)
    .innerJoin(uploads, eq(cmsMediaItems.uploadId, uploads.id))
    .where(eq(cmsMediaItems.userId, input.userId))
    .orderBy(desc(cmsMediaItems.createdAt), desc(cmsMediaItems.id))
    .limit(limit);

  return { items: rows.map(toAdminMediaItem) };
}

export async function getPublicCmsMediaById(mediaId: string): Promise<CmsMediaAssetRecord | null> {
  const [row] = await db
    .select({
      id: cmsMediaItems.id,
      uploadId: cmsMediaItems.uploadId,
      altText: cmsMediaItems.altText,
      caption: cmsMediaItems.caption,
      filename: uploads.filename,
      mimeType: uploads.mimeType,
      storageKey: uploads.storageKey,
      storageProvider: uploads.storageProvider,
    })
    .from(cmsMediaItems)
    .innerJoin(uploads, eq(cmsMediaItems.uploadId, uploads.id))
    .where(and(eq(cmsMediaItems.id, mediaId), like(uploads.mimeType, 'image/%')))
    .limit(1);

  if (!row) return null;

  const [publishedReference] = await db
    .select({ id: cmsPosts.id })
    .from(cmsPosts)
    .where(
      and(
        eq(cmsPosts.status, 'published'),
        lte(cmsPosts.publishedAt, new Date().toISOString()),
        or(
          eq(cmsPosts.featuredImageUploadId, row.uploadId),
          eq(cmsPosts.ogImageUploadId, row.uploadId),
        )!,
      ),
    )
    .limit(1);

  return publishedReference ? toPublicMediaAsset(row) : null;
}

export async function recordPostView(input: {
  postId: string;
  sessionId?: string | null;
  referrer?: string | null;
  userAgent?: string | null;
  viewedAt?: string;
}) {
  const [created] = await db
    .insert(cmsPostViews)
    .values({
      id: uuidv4(),
      postId: input.postId,
      sessionIdHash: hashOptional(input.sessionId),
      referrer: input.referrer ?? null,
      userAgentHash: hashOptional(input.userAgent),
      viewedAt: input.viewedAt ?? new Date().toISOString(),
    })
    .returning();
  return created!;
}

export async function getContentAnalytics(input: { limit?: number } = {}) {
  const limit = clampLimit(input.limit);
  const [total] = await db.select({ value: count(cmsPostViews.id) }).from(cmsPostViews);
  const viewRows = await db
    .select({
      viewedAt: cmsPostViews.viewedAt,
      categoryId: cmsPosts.categoryId,
      categoryName: cmsCategories.name,
    })
    .from(cmsPostViews)
    .innerJoin(cmsPosts, eq(cmsPostViews.postId, cmsPosts.id))
    .leftJoin(cmsCategories, eq(cmsPosts.categoryId, cmsCategories.id));
  const popularPosts = await db
    .select({
      postId: cmsPostViews.postId,
      title: cmsPosts.title,
      slug: cmsPosts.slug,
      viewCount: count(cmsPostViews.id),
    })
    .from(cmsPostViews)
    .innerJoin(cmsPosts, eq(cmsPostViews.postId, cmsPosts.id))
    .groupBy(cmsPostViews.postId, cmsPosts.title, cmsPosts.slug)
    .orderBy(sql`count(${cmsPostViews.id}) desc`, cmsPosts.title)
    .limit(limit);

  const viewsByDay = Array.from(
    viewRows.reduce((acc, row) => {
      const day = row.viewedAt.slice(0, 10);
      acc.set(day, (acc.get(day) ?? 0) + 1);
      return acc;
    }, new Map<string, number>()),
  )
    .map(([date, views]) => ({ date, views }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const topCategories = Array.from(
    viewRows.reduce((acc, row) => {
      const key = row.categoryId ?? 'uncategorised';
      const current = acc.get(key) ?? {
        categoryId: row.categoryId,
        name: row.categoryName ?? 'Uncategorised',
        views: 0,
      };
      current.views += 1;
      acc.set(key, current);
      return acc;
    }, new Map<string, { categoryId: string | null; name: string; views: number }>()),
  )
    .map(([, category]) => category)
    .sort((a, b) => b.views - a.views || a.name.localeCompare(b.name))
    .slice(0, limit);

  return {
    totalViews: Number(total?.value ?? 0),
    popularPosts: popularPosts.map((row) => ({
      ...row,
      viewCount: Number(row.viewCount),
    })),
    viewsByDay,
    topCategories,
  };
}

async function getRequiredPost(postId: string): Promise<CmsPostRecord> {
  const post = await getPostById(postId);
  if (!post) throw new NotFoundError('Post', postId);
  return post;
}

async function notifyAuthorOfComment(
  post: CmsPostRecord,
  commenterName: string,
  body: string,
): Promise<void> {
  if (!post.authorId) return;
  const [author] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, post.authorId))
    .limit(1);
  if (!author?.email) return;

  await sendCommentNotification({
    to: author.email,
    postTitle: post.title,
    postUrl: `/content/comments`,
    commenterName,
    excerpt: body.slice(0, 240),
  });
}

async function getPostById(postId: string): Promise<CmsPostRecord | null> {
  const posts = await hydratePosts([postId]);
  return posts[0] ?? null;
}

async function hydratePosts(postIds: string[]): Promise<CmsPostRecord[]> {
  if (postIds.length === 0) return [];
  const rows = await db
    .select({
      id: cmsPosts.id,
      type: cmsPosts.type,
      authorId: cmsPosts.authorId,
      authorName: users.name,
      categoryId: cmsPosts.categoryId,
      categoryName: cmsCategories.name,
      categorySlug: cmsCategories.slug,
      categoryDescription: cmsCategories.description,
      featuredImageUploadId: cmsPosts.featuredImageUploadId,
      ogImageUploadId: cmsPosts.ogImageUploadId,
      title: cmsPosts.title,
      slug: cmsPosts.slug,
      excerpt: cmsPosts.excerpt,
      bodyMarkdown: cmsPosts.bodyMarkdown,
      bodyHtml: cmsPosts.bodyHtml,
      status: cmsPosts.status,
      seoTitle: cmsPosts.seoTitle,
      seoDescription: cmsPosts.seoDescription,
      canonicalUrl: cmsPosts.canonicalUrl,
      readingTimeMinutes: cmsPosts.readingTimeMinutes,
      tableOfContents: cmsPosts.tableOfContents,
      scheduledAt: cmsPosts.scheduledAt,
      publishedAt: cmsPosts.publishedAt,
      createdAt: cmsPosts.createdAt,
      updatedAt: cmsPosts.updatedAt,
    })
    .from(cmsPosts)
    .leftJoin(users, eq(cmsPosts.authorId, users.id))
    .leftJoin(cmsCategories, eq(cmsPosts.categoryId, cmsCategories.id))
    .where(inArray(cmsPosts.id, postIds));

  const tagRows = await db
    .select({
      postId: cmsPostTags.postId,
      id: cmsTags.id,
      name: cmsTags.name,
      slug: cmsTags.slug,
    })
    .from(cmsPostTags)
    .innerJoin(cmsTags, eq(cmsPostTags.tagId, cmsTags.id))
    .where(inArray(cmsPostTags.postId, postIds));

  const tagsByPost = new Map<string, CmsTagRecord[]>();
  for (const tag of tagRows) {
    const list = tagsByPost.get(tag.postId) ?? [];
    list.push({ id: tag.id, name: tag.name, slug: tag.slug });
    tagsByPost.set(tag.postId, list);
  }

  const uploadIds = Array.from(new Set(rows.flatMap((row) => [
    row.featuredImageUploadId,
    row.ogImageUploadId,
  ]).filter((id): id is string => Boolean(id))));
  const mediaByUploadId = uploadIds.length > 0
    ? await loadCmsMediaByUploadId(uploadIds)
    : new Map<string, CmsMediaAssetRecord>();

  const byId = new Map(rows.map((row) => [
    row.id,
    toPost(
      row,
      tagsByPost.get(row.id) ?? [],
      row.featuredImageUploadId ? mediaByUploadId.get(row.featuredImageUploadId) ?? null : null,
      row.ogImageUploadId ? mediaByUploadId.get(row.ogImageUploadId) ?? null : null,
    ),
  ]));
  return postIds.map((id) => byId.get(id)).filter((post): post is CmsPostRecord => Boolean(post));
}

interface HydratedPostRow {
  id: string;
  type: string;
  authorId: string | null;
  authorName: string | null;
  categoryId: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  categoryDescription: string | null;
  featuredImageUploadId: string | null;
  ogImageUploadId: string | null;
  title: string;
  slug: string;
  excerpt: string | null;
  bodyMarkdown: string;
  bodyHtml: string | null;
  status: string;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  readingTimeMinutes: number;
  tableOfContents: unknown;
  scheduledAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

async function loadCmsMediaByUploadId(uploadIds: string[]): Promise<Map<string, CmsMediaAssetRecord>> {
  const rows = await db
    .select({
      id: cmsMediaItems.id,
      uploadId: cmsMediaItems.uploadId,
      altText: cmsMediaItems.altText,
      caption: cmsMediaItems.caption,
      filename: uploads.filename,
      mimeType: uploads.mimeType,
      storageKey: uploads.storageKey,
      storageProvider: uploads.storageProvider,
    })
    .from(cmsMediaItems)
    .innerJoin(uploads, eq(cmsMediaItems.uploadId, uploads.id))
    .where(inArray(cmsMediaItems.uploadId, uploadIds));

  return new Map(rows.map((row) => [row.uploadId, toPublicMediaAsset(row)]));
}

async function getAdminMediaItemById(mediaId: string, userId: string): Promise<CmsMediaLibraryRecord | null> {
  const [row] = await db
    .select({
      id: cmsMediaItems.id,
      uploadId: cmsMediaItems.uploadId,
      altText: cmsMediaItems.altText,
      caption: cmsMediaItems.caption,
      createdAt: cmsMediaItems.createdAt,
      filename: uploads.filename,
      mimeType: uploads.mimeType,
      size: uploads.size,
      storageKey: uploads.storageKey,
      storageProvider: uploads.storageProvider,
    })
    .from(cmsMediaItems)
    .innerJoin(uploads, eq(cmsMediaItems.uploadId, uploads.id))
    .where(and(eq(cmsMediaItems.id, mediaId), eq(cmsMediaItems.userId, userId)))
    .limit(1);

  return row ? toAdminMediaItem(row) : null;
}

function toPost(
  row: HydratedPostRow,
  tags: CmsTagRecord[],
  featuredImage: CmsMediaAssetRecord | null,
  ogImage: CmsMediaAssetRecord | null,
): CmsPostRecord {
  return {
    ...row,
    category: row.categoryId && row.categoryName && row.categorySlug
      ? {
          id: row.categoryId,
          parentId: null,
          name: row.categoryName,
          slug: row.categorySlug,
          description: row.categoryDescription ?? null,
        }
      : null,
    tags,
    featuredImage,
    ogImage,
    tableOfContents: Array.isArray(row.tableOfContents) ? row.tableOfContents : [],
  };
}

function toPublicMediaAsset(row: {
  id: string;
  uploadId: string;
  filename: string;
  mimeType: string;
  storageKey: string;
  storageProvider: string;
  altText: string | null;
  caption: string | null;
}): CmsMediaAssetRecord {
  return {
    id: row.id,
    uploadId: row.uploadId,
    url: publicMediaUrl(row.id),
    filename: row.filename,
    mimeType: row.mimeType,
    storageKey: row.storageKey,
    storageProvider: row.storageProvider,
    altText: row.altText,
    caption: row.caption,
  };
}

function toAdminMediaItem(row: {
  id: string;
  uploadId: string;
  filename: string;
  mimeType: string;
  size: number;
  storageKey: string;
  storageProvider: string;
  altText: string | null;
  caption: string | null;
  createdAt: string;
}): CmsMediaLibraryRecord {
  return {
    ...toPublicMediaAsset(row),
    url: adminUploadUrl(row.storageKey),
    size: row.size,
    createdAt: row.createdAt,
  };
}

function adminUploadUrl(storageKey: string): string {
  return `/api/uploads/file/${storageKey}`;
}

function publicMediaUrl(mediaId: string): string {
  return `/api/blog/media/${mediaId}`;
}

function toCategory(row: typeof cmsCategories.$inferSelect): CmsCategoryRecord {
  return {
    id: row.id,
    parentId: row.parentId,
    name: row.name,
    slug: row.slug,
    description: row.description,
  };
}

function toTag(row: typeof cmsTags.$inferSelect): CmsTagRecord {
  return { id: row.id, name: row.name, slug: row.slug };
}

function toComment(row: typeof cmsComments.$inferSelect | {
  id: string;
  postId: string;
  postTitle?: string | null;
  postSlug?: string | null;
  userId: string | null;
  displayName: string;
  body: string;
  status: string;
  moderatedBy: string | null;
  moderatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}): CmsCommentRecord {
  return {
    id: row.id,
    postId: row.postId,
    ...('postTitle' in row ? { postTitle: row.postTitle ?? undefined } : {}),
    ...('postSlug' in row ? { postSlug: row.postSlug ?? undefined } : {}),
    userId: row.userId,
    displayName: row.displayName,
    body: row.body,
    status: row.status as CmsCommentStatus,
    moderatedBy: row.moderatedBy,
    moderatedAt: row.moderatedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function estimateReadingTime(markdown: string): number {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]+`/g, ' ')
    .replace(/[#>*_[\]()!-]/g, ' ');
  const words = text.trim().split(/\s+/).filter(Boolean);
  return Math.max(1, Math.ceil(words.length / WORDS_PER_MINUTE));
}

function extractTableOfContents(markdown: string): TocItem[] {
  const seen = new Map<string, number>();
  return markdown
    .split(/\r?\n/)
    .map((line) => /^(#{1,6})\s+(.+)$/.exec(line.trim()))
    .filter((match): match is RegExpExecArray => Boolean(match))
    .map((match) => {
      const level = match[1]!.length;
      const text = stripInlineMarkdown(match[2]!.trim());
      const base = slugify(text);
      const countForSlug = seen.get(base) ?? 0;
      seen.set(base, countForSlug + 1);
      return {
        level,
        text,
        slug: countForSlug === 0 ? base : `${base}-${countForSlug + 1}`,
      };
    });
}

function stripInlineMarkdown(value: string): string {
  return value
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_~]/g, '');
}

async function ensureUniqueCategorySlug(value: string): Promise<string> {
  return ensureUniqueSlug(value, async (slug) => {
    const [row] = await db.select({ id: cmsCategories.id }).from(cmsCategories).where(eq(cmsCategories.slug, slug)).limit(1);
    return Boolean(row);
  });
}

async function ensureUniqueTagSlug(value: string): Promise<string> {
  return ensureUniqueSlug(value, async (slug) => {
    const [row] = await db.select({ id: cmsTags.id }).from(cmsTags).where(eq(cmsTags.slug, slug)).limit(1);
    return Boolean(row);
  });
}

async function ensureUniquePostSlug(value: string, excludePostId?: string): Promise<string> {
  return ensureUniqueSlug(value, async (slug) => {
    const condition = excludePostId
      ? and(eq(cmsPosts.slug, slug), ne(cmsPosts.id, excludePostId))
      : eq(cmsPosts.slug, slug);
    const [row] = await db.select({ id: cmsPosts.id }).from(cmsPosts).where(condition).limit(1);
    return Boolean(row);
  });
}

async function ensureUniqueSlug(
  value: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const base = slugify(value);
  let candidate = base;
  let suffix = 2;
  while (await exists(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

function slugify(value: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'untitled';
}

function clampLimit(raw: number | undefined): number {
  if (!raw || raw <= 0) return DEFAULT_LIMIT;
  return Math.min(MAX_LIMIT, Math.floor(raw));
}

function clampOffset(raw: number | undefined): number {
  if (!raw || raw <= 0) return 0;
  return Math.floor(raw);
}

function hashOptional(value: string | null | undefined): string | null {
  if (!value) return null;
  return createHash('sha256').update(value).digest('hex');
}
