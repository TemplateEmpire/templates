import { NextRequest } from 'next/server';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { ValidationError } from '@/lib/errors';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { updateChecklistItem } from '@/services/boardwold.service';

interface Params {
  params: Promise<Record<string, string>>;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'boardwold:checklist:update');
    if (limited) return limited;
    const session = await requireSession(request);
    const { id, itemId } = await params;
    if (!id) throw new ValidationError([{ field: 'id', message: 'Task id is required' }]);
    if (!itemId) throw new ValidationError([{ field: 'itemId', message: 'Checklist item id is required' }]);
    const item = await updateChecklistItem(session.userId, id, itemId, await request.json());
    return jsonResponse(item);
  } catch (error) {
    return handleApiError(error, request);
  }
}
