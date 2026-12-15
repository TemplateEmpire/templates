import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { notificationPreferencesUpdateSchema } from '@/validators/notification.schema';
import { getPreferences, updatePreferences } from '@/services/notification.service';
import { logAction } from '@/services/audit.service';
import { getClientIp, RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'settings:notifications');
    if (limited) return limited;
    const session = await requireSession(request);
    return jsonResponse(await getPreferences(session.userId));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'settings:notifications');
    if (limited) return limited;
    const session = await requireSession(request);
    const body = await readJsonBody(request);
    const input = notificationPreferencesUpdateSchema.parse(body);
    const result = await updatePreferences(session.userId, input.preferences);

    await logAction({
      userId: session.userId,
      action: 'notification.preferences_updated',
      entityType: 'notification_preference',
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
