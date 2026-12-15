import { NextRequest } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { NotFoundError } from '@/lib/errors';
import { getPublishedPostBySlug, recordPostView } from '@/services/cms.service';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const post = await getPublishedPostBySlug(slug);
    if (!post) throw new NotFoundError('Post', slug);

    await recordPostView({
      postId: post.id,
      sessionId: request.headers.get('x-session-id'),
      referrer: request.headers.get('referer'),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse(post);
  } catch (error) {
    return handleApiError(error, request);
  }
}
