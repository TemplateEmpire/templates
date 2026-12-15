import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError } from '@/lib/api-utils';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'integrations:status');
    if (limited) return limited;
    await requireSession(request);

    const integrations = [
      {
        name: 'smtp',
        label: 'Email (SMTP)',
        connected: !!process.env.SMTP_HOST,
      },
      {
        name: 'storage',
        label: 'Object storage',
        connected: !!process.env.S3_BUCKET,
      },
      {
        name: 'webhooks',
        label: 'Outbound webhooks',
        connected: !!process.env.WEBHOOK_ENCRYPTION_KEY,
      },
    ];

    return NextResponse.json({ data: { integrations } });
  } catch (error) {
    return handleApiError(error, request);
  }
}
