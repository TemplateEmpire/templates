import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { createPostDraft, listPosts } from '@/services/cms.service';
import { createPostSchema, listPostsSchema } from '@/validators/cms.schema';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const query = listPostsSchema.parse(params);
    return jsonResponse(await listPosts(query));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'cms:post:create');
    if (limited) return limited;

    const session = await requireAdmin(request);
    const input = createPostSchema.parse(await request.json());
    const post = await createPostDraft({
      ...input,
      authorId: session.userId,
    });
    return jsonResponse(post, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
