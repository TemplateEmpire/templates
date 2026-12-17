import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { notificationListSchema } from '@/validators/notification.schema';
import { listNotifications } from '@/services/notification.service';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'notifications');
    if (limited) return limited;

    const session = await requireSession(request);
    const params = notificationListSchema.parse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    const result = await listNotifications(session.userId, params.unread, params.limit, params.cursor);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
