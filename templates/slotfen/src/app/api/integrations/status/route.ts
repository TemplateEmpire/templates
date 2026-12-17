import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError } from '@/lib/api-utils';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';
import { SITE_CONFIG } from '@/lib/site-config';

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'integrations:status');
    if (limited) return limited;
    await requireSession(request);

    const integrations = [
      {
        name: 'stripe',
        label: 'Stripe Checkout (Pro)',
        connected: SITE_CONFIG.commerce.mode === 'payment'
          && !!process.env.STRIPE_SECRET_KEY
          && !!process.env.STRIPE_WEBHOOK_SECRET,
      },
      {
        name: 'google',
        label: 'Google',
        connected: !!process.env.GOOGLE_CLIENT_ID,
      },
      {
        name: 'github',
        label: 'GitHub',
        connected: !!process.env.GITHUB_CLIENT_ID,
      },
      {
        name: 'smtp',
        label: 'Email (SMTP)',
        connected: !!process.env.SMTP_HOST,
      },
    ];

    return NextResponse.json({ data: { integrations } });
  } catch (error) {
    return handleApiError(error, request);
  }
}
