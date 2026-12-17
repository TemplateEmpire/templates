import { NextRequest } from 'next/server';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { ValidationError } from '@/lib/errors';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { deleteProjectTask, updateProjectTask } from '@/services/boardwold.service';

interface Params {
  params: Promise<Record<string, string>>;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'boardwold:tasks:update');
    if (limited) return limited;
    const session = await requireSession(request);
    const { id } = await params;
    if (!id) throw new ValidationError([{ field: 'id', message: 'Task id is required' }]);
    const task = await updateProjectTask(session.userId, id, await request.json());
    return jsonResponse(task);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'boardwold:tasks:delete');
    if (limited) return limited;
    const session = await requireSession(request);
    const { id } = await params;
    if (!id) throw new ValidationError([{ field: 'id', message: 'Task id is required' }]);
    await deleteProjectTask(session.userId, id);
    return jsonResponse({ ok: true });
  } catch (error) {
    return handleApiError(error, request);
  }
}
