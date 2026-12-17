import { z } from 'zod';

export const postVisibilitySchema = z.enum(['public', 'followers']);

// imageUrl accepts either an absolute http(s) URL or the authenticated post
// media route returned by POST /api/upload. Uploaded post media must not use
// public static /uploads paths because followers-only/private posts need the
// media bytes to pass through the same visibility matrix as the post JSON.
const absoluteHttpUrl = z.string().url().refine(
  (v) => {
    try {
      const u = new URL(v);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  },
  'imageUrl must be an http(s) URL',
);

const POST_MEDIA_RE = /^\/api\/posts\/media\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/download$/i;
const postMediaPath = z
  .string()
  .regex(POST_MEDIA_RE, 'imageUrl must be /api/posts/media/<uploadId>/download');

const postImageUrlSchema = z
  .union([absoluteHttpUrl, postMediaPath])
  .pipe(z.string().max(2048));

export const createPostSchema = z.object({
  content: z.string().trim().min(1, 'Post content cannot be empty').max(5000),
  visibility: postVisibilitySchema.optional(),
  imageUrl: postImageUrlSchema.optional().nullable(),
});

export const updatePostSchema = z.object({
  content: z.string().trim().min(1, 'Post content cannot be empty').max(5000).optional(),
  visibility: postVisibilitySchema.optional(),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type PostVisibility = z.infer<typeof postVisibilitySchema>;
