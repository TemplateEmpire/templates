import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, validateUUID } from '@/lib/api-utils';
import { deleteComment, moderateComment } from '@/services/cms.service';
import { moderateCommentSchema } from '@/validators/cms.schema';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const session = await requireAdmin(request);
    const { id } = await context.params;
    validateUUID(id);
    const input = moderateCommentSchema.parse(await request.json());
    return jsonResponse(await moderateComment({
      commentId: id,
      moderatorId: session.userId,
      status: input.status,
    }));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await requireAdmin(request);
    const { id } = await context.params;
    validateUUID(id);
    await deleteComment(id);
    return jsonResponse({ deleted: true });
  } catch (error) {
    return handleApiError(error, request);
  }
}
