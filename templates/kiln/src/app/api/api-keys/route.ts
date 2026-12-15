import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { and, eq, isNull } from 'drizzle-orm';
import { AppError, NotFoundError } from '@/lib/errors';
import {
  assertCurrentPassword,
  assertFreshInteractiveSession,
} from '@/lib/auth/reauth';
import { createApiKeySchema } from '@/validators/integration.schema';
import { listApiKeys, createApiKey } from '@/services/integration.service';
import { logAction } from '@/services/audit.service';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { deliverUserWebhookEvent } from '@/services/user-webhook-delivery.service';

const API_KEY_CREATE_LIMIT = { limit: 10, windowMs: 60 * 60 * 1000 }; // 10 per hour

async function assertCanCreateApiKey(input: {
  userId: string;
  sessionId?: string;
  currentPassword?: string;
}) {
  const [user] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(and(eq(users.id, input.userId), isNull(users.deletedAt)))
    .limit(1);

  if (!user) {
    throw new NotFoundError('User', input.userId);
  }

  if (user.passwordHash) {
    if (!input.currentPassword) {
      throw new AppError(
        'REAUTH_REQUIRED',
        'Current password is required before creating an API key.',
        403,
      );
    }
    await assertCurrentPassword({
      userId: input.userId,
      password: input.currentPassword,
      passwordHash: user.passwordHash,
    });
    return;
  }

  await assertFreshInteractiveSession({
    userId: input.userId,
    sessionId: input.sessionId,
    message: 'Sign in again before creating an API key.',
  });
}

export async function GET(request: NextRequest) {
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.general, 'api-keys:list');
    if (limited) return limited;

    const session = await requireSession(request);
    return jsonResponse(await listApiKeys(session.userId));
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const rateLimited = await rateLimitResponse(request, API_KEY_CREATE_LIMIT, 'api-key-create');
    if (rateLimited) return rateLimited;

    const body = await readJsonBody(request);
    const input = createApiKeySchema.parse(body);
    await assertCanCreateApiKey({
      userId: session.userId,
      sessionId: session.sessionId,
      currentPassword: input.currentPassword,
    });
    const result = await createApiKey(session.userId, input.name);

    await logAction({
      userId: session.userId,
      action: 'api_key.created',
      entityType: 'api_key',
      entityId: result.id,
      details: { name: input.name },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    await deliverUserWebhookEvent(session.userId, 'api_key.created', {
      apiKeyId: result.id,
      name: input.name,
      prefix: result.prefix,
      createdAt: result.createdAt,
    });

    return jsonResponse(result, 201);
  } catch (error) {
    return handleApiError(error, request);
  }
}
