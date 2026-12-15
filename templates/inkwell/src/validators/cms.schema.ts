import { z } from 'zod';

const optionalTrimmed = (max: number) =>
  z.string().trim().max(max).optional().nullable();

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  slug: z.string().trim().min(1).max(160).optional(),
  parentId: z.string().uuid().optional().nullable(),
  description: optionalTrimmed(500),
});

export const createTagSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  slug: z.string().trim().min(1).max(160).optional(),
});

export const createPostSchema = z.object({
  type: z.enum(['post', 'page']).default('post'),
  title: z.string().trim().min(1, 'Title is required').max(220),
  slug: z.string().trim().min(1).max(240).optional(),
  excerpt: optionalTrimmed(500),
  bodyMarkdown: z.string().trim().min(1, 'Body is required'),
  bodyHtml: z.string().max(200_000).optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  tagIds: z.array(z.string().uuid()).max(30).default([]),
  featuredImageUploadId: z.string().uuid().optional().nullable(),
  ogImageUploadId: z.string().uuid().optional().nullable(),
  seoTitle: optionalTrimmed(255),
  seoDescription: optionalTrimmed(320),
  canonicalUrl: z.string().url().max(2048).optional().nullable(),
  scheduledAt: z.string().datetime().optional().nullable(),
});

export const updatePostSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(220),
  excerpt: optionalTrimmed(500),
  bodyMarkdown: z.string().trim().min(1, 'Body is required'),
  bodyHtml: z.string().max(200_000).optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  tagIds: z.array(z.string().uuid()).max(30).optional(),
  featuredImageUploadId: z.string().uuid().optional().nullable(),
  ogImageUploadId: z.string().uuid().optional().nullable(),
});

export const publishPostSchema = z.object({
  publishedAt: z.string().datetime().optional(),
});

export const listPostsSchema = z.object({
  status: z.enum(['draft', 'published', 'archived']).optional(),
  type: z.enum(['post', 'page']).optional(),
  search: z.string().trim().max(200).optional(),
  categoryId: z.string().uuid().optional(),
  tagId: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).max(10_000).optional(),
});

export const createMediaItemSchema = z.object({
  uploadId: z.string().uuid(),
  altText: optionalTrimmed(255),
  caption: optionalTrimmed(1000),
});

export const createCommentSchema = z.object({
  displayName: z.string().trim().min(1, 'Name is required').max(120),
  email: z.string().trim().email().max(255).optional().nullable(),
  body: z.string().trim().min(1, 'Comment is required').max(3000),
});

export const listCommentsSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const moderateCommentSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type CreateTagInput = z.infer<typeof createTagSchema>;
export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type PublishPostInput = z.infer<typeof publishPostSchema>;
export type ListPostsInput = z.infer<typeof listPostsSchema>;
export type CreateMediaItemInput = z.infer<typeof createMediaItemSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type ListCommentsInput = z.infer<typeof listCommentsSchema>;
export type ModerateCommentInput = z.infer<typeof moderateCommentSchema>;
