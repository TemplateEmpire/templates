import { NextRequest } from 'next/server';

import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { createSSEResponse } from '@/lib/events/sse';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { notificationChannel, type NotificationEvent } from '@/services/notification.service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'notifications:stream');
  if (limited) return limited;

  const session = await getBrowserStreamSession(request);

  return createSSEResponse<NotificationEvent>({
    channel: notificationChannel(session?.userId ?? 'anonymous'),
    signal: request.signal,
    authorize: () => session !== null,
  });
}
