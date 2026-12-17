import { NextRequest } from 'next/server';

import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { ValidationError } from '@/lib/errors';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { removeBoardMember } from '@/services/boardwold.service';

interface Params {
  params: Promise<Record<string, string>>;
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'boardwold:members:remove');
    if (limited) return limited;
    const session = await requireSession(request);
    const { id, memberUserId } = await params;
    if (!id) throw new ValidationError([{ field: 'id', message: 'Board id is required' }]);
    if (!memberUserId) {
      throw new ValidationError([{ field: 'memberUserId', message: 'Board member user id is required' }]);
    }
    const workspace = await removeBoardMember(session.userId, id, memberUserId);
    return jsonResponse(workspace);
  } catch (error) {
    return handleApiError(error, request);
  }
}
