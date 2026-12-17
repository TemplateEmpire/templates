import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { AppError } from '@/lib/errors';
import { disconnectAccount } from '@/services/user.service';

const VALID_PROVIDERS = ['google', 'github'];

interface RouteParams {
  params: Promise<{ provider: string }>;
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireSession(request);
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, `disconnect-oauth:${session.userId}`);
    if (limited) return limited;
    const { provider } = await params;

    if (!VALID_PROVIDERS.includes(provider)) {
      throw new AppError('VALIDATION_ERROR', `Invalid provider: ${provider}`, 400);
    }

    const result = await disconnectAccount(session.userId, provider);
    return jsonResponse(result);
  } catch (error) {
    return handleApiError(error, request);
  }
}
