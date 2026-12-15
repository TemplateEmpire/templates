import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { NotFoundError } from '@/lib/errors';
import { getCmsPostById, updatePostContent } from '@/services/cms.service';
import { updatePostSchema } from '@/validators/cms.schema';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await requireAdmin(request);
    const { id } = await context.params;
    validateUUID(id);
    const post = await getCmsPostById(id);
    if (!post) throw new NotFoundError('Post', id);
    return jsonResponse(post);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const session = await requireAdmin(request);
    const { id } = await context.params;
    validateUUID(id);
    const input = updatePostSchema.parse(await request.json());
    const post = await updatePostContent({
      postId: id,
      editorId: session.userId,
      ...input,
    });
    return jsonResponse(post);
  } catch (error) {
    return handleApiError(error, request);
  }
}
