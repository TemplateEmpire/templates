import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, validateUUID } from '@/lib/api-utils';
import { markRead } from '@/services/notification.service';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'notifications:read');
    if (limited) return limited;
    const session = await requireSession(request);
    const { id } = await params;
    validateUUID(id);
    const updated = await markRead(session.userId, id);
    if (!updated) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Notification not found' } },
        { status: 404 },
      );
    }
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error, request);
  }
}
