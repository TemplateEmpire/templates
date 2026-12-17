import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { createBooking, createBookingSchema } from '@/lib/booking/service';
import { REFRESH_TOKEN_COOKIE } from '@/lib/auth/cookie';
import { validateRefreshToken } from '@/lib/auth/session';
import { checkRateLimit, getClientIp, RATE_LIMITS, rateLimitResponse } from '@/lib/rate-limit';

type RateLimitConfig = { limit: number; windowMs: number };

function hashRateLimitValue(value: string): string {
  return createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
}

function tooManyRequests(config: RateLimitConfig, resetMs: number): NextResponse {
  const retryAfterSeconds = Math.ceil(resetMs / 1000);
  return NextResponse.json(
    {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please try again later.',
        retryAfter: retryAfterSeconds,
      },
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSeconds),
        'X-RateLimit-Limit': String(config.limit),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': String(Math.ceil((Date.now() + resetMs) / 1000)),
      },
    },
  );
}

async function rateLimitKeyResponse(key: string, config: RateLimitConfig): Promise<NextResponse | null> {
  const result = await checkRateLimit(key, config);
  return result.allowed ? null : tooManyRequests(config, result.resetMs);
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    if (clientIp !== 'unknown') {
      const ipLimited = await rateLimitResponse(request, RATE_LIMITS.publicBookingIp, 'bookings:public:ip');
      if (ipLimited) return ipLimited;
    }

    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (parsed.success) {
      const emailLimited = await rateLimitKeyResponse(
        `bookings:public:email:${hashRateLimitValue(parsed.data.customer.email)}`,
        RATE_LIMITS.publicBookingEmail,
      );
      if (emailLimited) return emailLimited;

      const slotLimited = await rateLimitKeyResponse(
        `bookings:public:slot:${parsed.data.serviceSlug}:${parsed.data.slotId}`,
        RATE_LIMITS.publicBookingSlot,
      );
      if (slotLimited) return slotLimited;
    }

    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE);
    let userId: string | null = null;
    if (refreshToken?.value) {
      try {
        userId = (await validateRefreshToken(refreshToken.value))?.userId ?? null;
      } catch {
        userId = null;
      }
    }
    return jsonResponse(await createBooking(body, { userId }), 201);
  } catch (error) {
    if (error instanceof Error && ['SLOT_UNAVAILABLE', 'DAILY_LIMIT_REACHED', 'LEAD_TIME_REQUIRED'].includes(error.message)) {
      return NextResponse.json({ error: { code: error.message, message: 'Selected slot is unavailable' } }, { status: 409 });
    }
    return handleApiError(error, request);
  }
}
