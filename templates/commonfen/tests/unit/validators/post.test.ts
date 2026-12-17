import { describe, it, expect } from 'vitest';
import { createPostSchema } from '@/validators/post.schema';

describe('createPostSchema - imageUrl', () => {
  const baseInput = { content: 'hello world', visibility: 'public' as const };

  it('accepts an absolute https URL', () => {
    const result = createPostSchema.safeParse({
      ...baseInput,
      imageUrl: 'https://cdn.example.com/posts/abc.jpg',
    });
    expect(result.success).toBe(true);
  });

  it('accepts an absolute http URL', () => {
    const result = createPostSchema.safeParse({
      ...baseInput,
      imageUrl: 'http://localhost:3000/posts/abc.jpg',
    });
    expect(result.success).toBe(true);
  });

  it('accepts the authenticated post media download URL the upload route returns', () => {
    const result = createPostSchema.safeParse({
      ...baseInput,
      imageUrl: '/api/posts/media/550e8400-e29b-41d4-a716-446655440000/download',
    });
    expect(result.success).toBe(true);
  });

  it('rejects javascript: scheme', () => {
    const result = createPostSchema.safeParse({
      ...baseInput,
      imageUrl: 'javascript:alert(1)',
    });
    expect(result.success).toBe(false);
  });

  it('rejects data: URLs', () => {
    const result = createPostSchema.safeParse({
      ...baseInput,
      imageUrl: 'data:image/png;base64,AAAA',
    });
    expect(result.success).toBe(false);
  });

  it('rejects file: scheme', () => {
    const result = createPostSchema.safeParse({
      ...baseInput,
      imageUrl: 'file:///etc/passwd',
    });
    expect(result.success).toBe(false);
  });

  it('rejects legacy public static upload URLs', () => {
    const result = createPostSchema.safeParse({
      ...baseInput,
      imageUrl: '/uploads/550e8400-e29b-41d4-a716-446655440000.jpg',
    });
    expect(result.success).toBe(false);
  });

  it('rejects path traversal in media URLs', () => {
    const result = createPostSchema.safeParse({
      ...baseInput,
      imageUrl: '/api/posts/media/../etc/passwd/download',
    });
    expect(result.success).toBe(false);
  });

  it('rejects media ids that are not UUID-shaped', () => {
    const result = createPostSchema.safeParse({
      ...baseInput,
      imageUrl: '/api/posts/media/anything/download',
    });
    expect(result.success).toBe(false);
  });

  it('rejects media URLs without the download suffix', () => {
    const result = createPostSchema.safeParse({
      ...baseInput,
      imageUrl: '/api/posts/media/550e8400-e29b-41d4-a716-446655440000',
    });
    expect(result.success).toBe(false);
  });

  it('round-trips upload-service to createPost validation', async () => {
    const uploadServiceReturnValue = '/api/posts/media/550e8400-e29b-41d4-a716-446655440000/download';
    const result = createPostSchema.safeParse({
      ...baseInput,
      imageUrl: uploadServiceReturnValue,
    });
    expect(result.success).toBe(true);
  });
});
