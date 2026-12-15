import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

const sendCommentNotification = vi.fn();

vi.mock('@/lib/cms/comment-email', () => ({
  sendCommentNotification,
}));

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schemaMod = await import('@/lib/db/schema');

  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });

  return { db: testDb };
});

const now = '2026-04-29T12:00:00.000Z';

async function resetCmsTables() {
  const { db } = await import('@/lib/db');
  const cms = schema as typeof schema & Record<string, never>;
  const tables = [
    cms.cmsPostViews,
    cms.cmsComments,
    cms.cmsPostTags,
    cms.cmsPostRevisions,
    cms.cmsMediaItems,
    cms.cmsPosts,
    cms.cmsTags,
    cms.cmsCategories,
    schema.uploads,
    schema.users,
  ].filter(Boolean);

  for (const table of tables) {
    await db.delete(table);
  }
}

async function seedAuthor() {
  const { db } = await import('@/lib/db');
  await db.insert(schema.users).values({
    id: 'author-1',
    email: 'author@example.com',
    emailVerified: true,
    passwordHash: 'hash',
    name: 'Ada Author',
    role: 'admin',
    createdAt: now,
    updatedAt: now,
  });
}

describe('cms service', () => {
  beforeEach(async () => {
    await resetCmsTables();
    await seedAuthor();
  });

  it('creates taxonomy and stores a draft post with generated metadata', async () => {
    const { createCategory, createTag, createPostDraft, listPosts } = await import(
      '@/services/cms.service'
    );

    const category = await createCategory({ name: 'Engineering Notes' });
    const tag = await createTag({ name: 'Next.js' });

    const draft = await createPostDraft({
      authorId: 'author-1',
      title: 'Building a CMS with Next.js',
      excerpt: 'A practical build note.',
      bodyMarkdown: [
        '# Intro',
        '',
        'This is a short editorial note about content systems.',
        '',
        '## Implementation',
        '',
        'Markdown remains portable while the database owns the workflow.',
      ].join('\n'),
      categoryId: category.id,
      tagIds: [tag.id],
      seoTitle: 'Building a CMS',
      seoDescription: 'A practical build note for CMS architecture.',
    });

    expect(draft.slug).toBe('building-a-cms-with-next-js');
    expect(draft.status).toBe('draft');
    expect(draft.readingTimeMinutes).toBe(1);
    expect(draft.tableOfContents).toEqual([
      { level: 1, text: 'Intro', slug: 'intro' },
      { level: 2, text: 'Implementation', slug: 'implementation' },
    ]);

    const page = await listPosts({ search: 'cms', status: 'draft' });
    expect(page.items).toHaveLength(1);
    expect(page.items[0]!.category?.name).toBe('Engineering Notes');
    expect(page.items[0]!.tags.map((t) => t.name)).toEqual(['Next.js']);
  });

  it('captures revisions on update and only exposes published posts publicly', async () => {
    const {
      createPostDraft,
      updatePostContent,
      getPostRevisions,
      publishPost,
      getPublishedPostBySlug,
    } = await import('@/services/cms.service');

    const draft = await createPostDraft({
      authorId: 'author-1',
      title: 'Draft Title',
      bodyMarkdown: '# Draft\n\nOriginal copy.',
    });

    await updatePostContent({
      postId: draft.id,
      editorId: 'author-1',
      title: 'Published Title',
      bodyMarkdown: '# Published\n\nUpdated copy.',
    });

    const revisions = await getPostRevisions(draft.id);
    expect(revisions).toHaveLength(1);
    expect(revisions[0]!.title).toBe('Draft Title');
    expect(revisions[0]!.bodyMarkdown).toContain('Original copy');

    await publishPost({ postId: draft.id, editorId: 'author-1', publishedAt: now });

    const publicPost = await getPublishedPostBySlug('published-title');
    expect(publicPost?.title).toBe('Published Title');

    const future = await createPostDraft({
      authorId: 'author-1',
      title: 'Future Post',
      bodyMarkdown: '# Soon',
      scheduledAt: '2099-01-01T00:00:00.000Z',
    });
    await publishPost({
      postId: future.id,
      editorId: 'author-1',
      publishedAt: '2099-01-01T00:00:00.000Z',
    });

    await expect(getPublishedPostBySlug('future-post')).resolves.toBeNull();
  });

  it('exposes published static pages separately from blog posts', async () => {
    const {
      createPostDraft,
      publishPost,
      getPublishedPageBySlug,
      listPublishedPages,
    } = await import('@/services/cms.service');

    const page = await createPostDraft({
      authorId: 'author-1',
      type: 'page',
      title: 'About Inkwell',
      slug: 'about',
      bodyMarkdown: '# About Inkwell',
      seoTitle: 'About Inkwell',
    });
    const post = await createPostDraft({
      authorId: 'author-1',
      type: 'post',
      title: 'About Post',
      slug: 'about-post',
      bodyMarkdown: '# About Post',
    });
    await publishPost({ postId: page.id, editorId: 'author-1', publishedAt: now });
    await publishPost({ postId: post.id, editorId: 'author-1', publishedAt: now });

    await expect(getPublishedPageBySlug('about')).resolves.toMatchObject({
      id: page.id,
      type: 'page',
      title: 'About Inkwell',
    });
    await expect(getPublishedPageBySlug('about-post')).resolves.toBeNull();
    await expect(listPublishedPages()).resolves.toMatchObject({
      items: [expect.objectContaining({ id: page.id, type: 'page' })],
    });
  });

  it('finds related published posts by shared category and tags', async () => {
    const {
      createCategory,
      createTag,
      createPostDraft,
      publishPost,
      listRelatedPublishedPosts,
    } = await import('@/services/cms.service');

    const category = await createCategory({ name: 'Strategy' });
    const sharedTag = await createTag({ name: 'Editorial' });
    const otherTag = await createTag({ name: 'Internal' });
    const source = await createPostDraft({
      authorId: 'author-1',
      title: 'Source Post',
      bodyMarkdown: '# Source',
      categoryId: category.id,
      tagIds: [sharedTag.id],
    });
    const sameCategory = await createPostDraft({
      authorId: 'author-1',
      title: 'Same Category',
      bodyMarkdown: '# Same Category',
      categoryId: category.id,
    });
    const sameTag = await createPostDraft({
      authorId: 'author-1',
      title: 'Same Tag',
      bodyMarkdown: '# Same Tag',
      tagIds: [sharedTag.id],
    });
    const draft = await createPostDraft({
      authorId: 'author-1',
      title: 'Draft Match',
      bodyMarkdown: '# Draft Match',
      categoryId: category.id,
      tagIds: [otherTag.id],
    });

    for (const post of [source, sameCategory, sameTag]) {
      await publishPost({ postId: post.id, editorId: 'author-1', publishedAt: now });
    }

    const related = await listRelatedPublishedPosts({
      postId: source.id,
      categoryId: source.categoryId,
      tagIds: source.tags.map((tag) => tag.id),
    });

    expect(related.items.map((post) => post.title)).toEqual(['Same Category', 'Same Tag']);
    expect(related.items.map((post) => post.id)).not.toContain(source.id);
    expect(related.items.map((post) => post.id)).not.toContain(draft.id);
  });

  it('paginates published posts with a deterministic hasMore flag', async () => {
    const { createPostDraft, publishPost, listPublishedPosts } = await import('@/services/cms.service');

    const first = await createPostDraft({
      authorId: 'author-1',
      title: 'First Post',
      bodyMarkdown: '# First',
    });
    const second = await createPostDraft({
      authorId: 'author-1',
      title: 'Second Post',
      bodyMarkdown: '# Second',
    });
    const third = await createPostDraft({
      authorId: 'author-1',
      title: 'Third Post',
      bodyMarkdown: '# Third',
    });
    await publishPost({ postId: first.id, editorId: 'author-1', publishedAt: '2026-04-27T12:00:00.000Z' });
    await publishPost({ postId: second.id, editorId: 'author-1', publishedAt: '2026-04-28T12:00:00.000Z' });
    await publishPost({ postId: third.id, editorId: 'author-1', publishedAt: '2026-04-29T12:00:00.000Z' });

    const firstPage = await listPublishedPosts({ limit: 2 });
    expect(firstPage.items.map((post) => post.title)).toEqual(['Third Post', 'Second Post']);
    expect(firstPage.hasMore).toBe(true);

    const secondPage = await listPublishedPosts({ limit: 2, offset: 2 });
    expect(secondPage.items.map((post) => post.title)).toEqual(['First Post']);
    expect(secondPage.hasMore).toBe(false);
  });

  it('wraps uploads as reusable media-library items', async () => {
    const { db } = await import('@/lib/db');
    const { createMediaItem, listMediaItems } = await import('@/services/cms.service');

    await db.insert(schema.uploads).values({
      id: 'upload-1',
      userId: 'author-1',
      filename: 'hero.png',
      mimeType: 'image/png',
      size: 2048,
      storageKey: 'uploads/author-1/hero.png',
      storageProvider: 'local',
      createdAt: now,
    });

    const media = await createMediaItem({
      uploadId: 'upload-1',
      userId: 'author-1',
      altText: 'Editorial hero image',
      caption: 'A warm editorial workspace.',
    });

    expect(media.altText).toBe('Editorial hero image');

    const library = await listMediaItems({ userId: 'author-1' });
    expect(library.items).toHaveLength(1);
    expect(library.items[0]!.filename).toBe('hero.png');
    expect(library.items[0]!.mimeType).toBe('image/png');
    expect(library.items[0]!.url).toBe('/api/uploads/file/uploads/author-1/hero.png');
  });

  it('attaches featured and social images to published posts', async () => {
    const { db } = await import('@/lib/db');
    const {
      createMediaItem,
      createPostDraft,
      publishPost,
      getPublishedPostBySlug,
      getPublicCmsMediaById,
    } = await import('@/services/cms.service');

    await db.insert(schema.uploads).values({
      id: 'upload-featured',
      userId: 'author-1',
      filename: 'featured.png',
      mimeType: 'image/png',
      size: 4096,
      storageKey: 'uploads/author-1/featured.png',
      storageProvider: 'local',
      createdAt: now,
    });

    const media = await createMediaItem({
      uploadId: 'upload-featured',
      userId: 'author-1',
      altText: 'Editorial workflow board',
      caption: 'A planned publishing workflow.',
    });
    const post = await createPostDraft({
      authorId: 'author-1',
      title: 'Image Post',
      bodyMarkdown: '# Image Post',
      featuredImageUploadId: 'upload-featured',
      ogImageUploadId: 'upload-featured',
    });
    await publishPost({ postId: post.id, editorId: 'author-1', publishedAt: now });

    const publicPost = await getPublishedPostBySlug('image-post');
    expect(publicPost?.featuredImage).toMatchObject({
      id: media.id,
      uploadId: 'upload-featured',
      altText: 'Editorial workflow board',
      url: `/api/blog/media/${media.id}`,
    });
    expect(publicPost?.ogImage?.url).toBe(`/api/blog/media/${media.id}`);

    await expect(getPublicCmsMediaById(media.id)).resolves.toMatchObject({
      id: media.id,
      mimeType: 'image/png',
      storageKey: 'uploads/author-1/featured.png',
    });
  });

  it('records post views and reports popular content', async () => {
    const {
      createPostDraft,
      publishPost,
      recordPostView,
      getContentAnalytics,
    } = await import('@/services/cms.service');

    const first = await createPostDraft({
      authorId: 'author-1',
      title: 'Popular Post',
      bodyMarkdown: '# Popular',
    });
    const second = await createPostDraft({
      authorId: 'author-1',
      title: 'Quiet Post',
      bodyMarkdown: '# Quiet',
    });
    await publishPost({ postId: first.id, editorId: 'author-1', publishedAt: now });
    await publishPost({ postId: second.id, editorId: 'author-1', publishedAt: now });

    await recordPostView({ postId: first.id, sessionId: 's1', viewedAt: now });
    await recordPostView({ postId: first.id, sessionId: 's2', viewedAt: now });
    await recordPostView({ postId: second.id, sessionId: 's3', viewedAt: now });

    const analytics = await getContentAnalytics();
    expect(analytics.totalViews).toBe(3);
    expect(analytics.popularPosts[0]).toMatchObject({
      postId: first.id,
      title: 'Popular Post',
      viewCount: 2,
    });
    expect(analytics.viewsByDay).toEqual([{ date: '2026-04-29', views: 3 }]);
  });

  it('queues public comments, notifies the author, and supports moderation', async () => {
    const {
      createPostDraft,
      publishPost,
      createComment,
      listApprovedComments,
      listCommentsForModeration,
      moderateComment,
      deleteComment,
    } = await import('@/services/cms.service');

    const post = await createPostDraft({
      authorId: 'author-1',
      title: 'Commentable Post',
      bodyMarkdown: '# Comments',
    });
    await publishPost({ postId: post.id, editorId: 'author-1', publishedAt: now });

    const comment = await createComment({
      postId: post.id,
      displayName: 'Reader One',
      email: 'reader@example.com',
      body: 'Useful article.',
      createdAt: now,
    });

    expect(comment.status).toBe('pending');
    expect(sendCommentNotification).toHaveBeenCalledWith(expect.objectContaining({
      to: 'author@example.com',
      postTitle: 'Commentable Post',
      commenterName: 'Reader One',
    }));
    await expect(listApprovedComments(post.id)).resolves.toEqual([]);

    const queue = await listCommentsForModeration({ status: 'pending' });
    expect(queue.items[0]).toMatchObject({
      id: comment.id,
      postTitle: 'Commentable Post',
      displayName: 'Reader One',
    });

    const approved = await moderateComment({
      commentId: comment.id,
      moderatorId: 'author-1',
      status: 'approved',
      moderatedAt: now,
    });
    expect(approved.status).toBe('approved');
    expect(await listApprovedComments(post.id)).toHaveLength(1);

    await deleteComment(comment.id);
    await expect(listApprovedComments(post.id)).resolves.toEqual([]);
  });
});
