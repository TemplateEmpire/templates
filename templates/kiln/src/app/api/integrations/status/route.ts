import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError } from '@/lib/api-utils';
import { RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

const hasValue = (value: string | undefined) => Boolean(value?.trim());

function isSmtpConfigured() {
  const host = process.env.SMTP_HOST?.trim();
  if (!host || !hasValue(process.env.SMTP_FROM)) return false;

  const localRelay = ['localhost', '127.0.0.1', '::1'].includes(host);
  return localRelay || (hasValue(process.env.SMTP_USER) && hasValue(process.env.SMTP_PASS));
}

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'integrations:status');
    if (limited) return limited;
    await requireSession(request);

    const integrations = [
      {
        name: 'stripe',
        label: 'Stripe',
        configured:
          hasValue(process.env.STRIPE_SECRET_KEY) &&
          hasValue(process.env.STRIPE_WEBHOOK_SECRET) &&
          hasValue(process.env.STRIPE_PRICE_ID_PRO_MONTHLY) &&
          hasValue(process.env.STRIPE_PRICE_ID_PRO_ANNUAL) &&
          hasValue(process.env.STRIPE_PRICE_ID_BUSINESS_MONTHLY) &&
          hasValue(process.env.STRIPE_PRICE_ID_BUSINESS_ANNUAL),
      },
      {
        name: 'google',
        label: 'Google',
        configured:
          hasValue(process.env.GOOGLE_CLIENT_ID) && hasValue(process.env.GOOGLE_CLIENT_SECRET),
      },
      {
        name: 'github',
        label: 'GitHub',
        configured:
          hasValue(process.env.GITHUB_CLIENT_ID) && hasValue(process.env.GITHUB_CLIENT_SECRET),
      },
      {
        name: 'smtp',
        label: 'Email (SMTP)',
        configured: isSmtpConfigured(),
      },
    ];

    return NextResponse.json({ data: { integrations } });
  } catch (error) {
    return handleApiError(error, request);
  }
}
