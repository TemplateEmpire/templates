import { NextRequest } from 'next/server';
import { getSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { NotFoundError } from '@/lib/errors';
import {
  createComment,
  getPublishedPostBySlug,
  listApprovedComments,
} from '@/services/cms.service';
import { createCommentSchema } from '@/validators/cms.schema';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const post = await getPublishedPostBySlug(slug);
    if (!post) throw new NotFoundError('Post', slug);
    return jsonResponse({ items: await listApprovedComments(post.id) });
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const post = await getPublishedPostBySlug(slug);
    if (!post) throw new NotFoundError('Post', slug);
    const session = await getSession(request);
    const input = createCommentSchema.parse(await request.json());
    const comment = await createComment({
      postId: post.id,
      userId: session?.userId ?? null,
      ...input,
    });
    return jsonResponse(comment, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
