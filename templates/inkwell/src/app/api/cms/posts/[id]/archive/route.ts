import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { archivePost } from '@/services/cms.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const session = await requireAdmin(request);
    const { id } = await context.params;
    validateUUID(id);
    const post = await archivePost({ postId: id, editorId: session.userId });
    return jsonResponse(post);
  } catch (error) {
    return handleApiError(error, request);
  }
}
