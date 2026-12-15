import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { publishPost } from '@/services/cms.service';
import { publishPostSchema } from '@/validators/cms.schema';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const session = await requireAdmin(request);
    const { id } = await context.params;
    validateUUID(id);
    const input = publishPostSchema.parse(await request.json());
    const post = await publishPost({
      postId: id,
      editorId: session.userId,
      publishedAt: input.publishedAt,
    });
    return jsonResponse(post);
  } catch (error) {
    return handleApiError(error, request);
  }
}
