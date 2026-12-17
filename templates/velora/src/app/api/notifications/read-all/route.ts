import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError } from '@/lib/api-utils';
import { markAllRead } from '@/services/notification.service';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'notifications:read-all');
    if (limited) return limited;
    const session = await requireSession(request);
    await markAllRead(session.userId);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error, request);
  }
}
