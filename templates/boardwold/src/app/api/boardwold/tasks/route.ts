import { NextRequest } from 'next/server';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { createProjectTask, quickAddTask } from '@/services/boardwold.service';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'boardwold:tasks:create');
    if (limited) return limited;
    const session = await requireSession(request);
    const body = await request.json();
    const task = body.mode === 'quick'
      ? await quickAddTask(session.userId, body)
      : await createProjectTask(session.userId, body);
    return jsonResponse(task, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
