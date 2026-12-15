import { NextRequest } from 'next/server';
import { and, eq, isNull } from 'drizzle-orm';
import { acceptInviteSchema } from '@/validators/auth.schema';
import { db } from '@/lib/db';
import { users, invitationTokens, sessions } from '@/lib/db/schema';
import { hashPassword, hashToken } from '@/lib/auth/hash';
import { createSession } from '@/lib/auth/session';
import { setRefreshTokenCookie } from '@/lib/auth/cookie';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { AppError } from '@/lib/errors';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';

export async function POST(request: NextRequest) {
  try {
    const blocked = await rateLimitResponse(request, RATE_LIMITS.auth, 'accept-invite');
    if (blocked) return blocked;

    const body = await request.json();
    const { token, password } = acceptInviteSchema.parse(body);

    const tokenHash = hashToken(token);
    const now = new Date().toISOString();
    const passwordHash = await hashPassword(password);

    let acceptedUser: typeof users.$inferSelect | undefined;

    await db.transaction(async (tx) => {
      const [link] = await tx
        .select()
        .from(invitationTokens)
        .where(eq(invitationTokens.tokenHash, tokenHash))
        .limit(1);

      if (!link || link.usedAt || new Date(link.expiresAt) < new Date()) {
        throw new AppError('INVALID_TOKEN', 'Invitation link is invalid or expired', 400);
      }

      const claimed = await tx
        .update(invitationTokens)
        .set({ usedAt: now })
        .where(and(eq(invitationTokens.id, link.id), isNull(invitationTokens.usedAt)))
        .returning({ id: invitationTokens.id });

      if (claimed.length === 0) {
        throw new AppError('INVALID_TOKEN', 'Invitation link is invalid or expired', 400);
      }

      const [user] = await tx
        .update(users)
        .set({
          passwordHash,
          emailVerified: true,
          status: 'active',
          updatedAt: now,
        })
        .where(eq(users.id, link.userId))
        .returning();

      if (!user || user.deletedAt !== null) {
        throw new AppError('INVALID_TOKEN', 'Invitation link is invalid or expired', 400);
      }

      await tx.delete(sessions).where(eq(sessions.userId, user.id));
      acceptedUser = user;
    });

    if (!acceptedUser) {
      throw new AppError('INVALID_TOKEN', 'Invitation link is invalid or expired', 400);
    }

    const { refreshToken, ...tokens } = await createSession(
      { id: acceptedUser.id, role: acceptedUser.role },
      {
        userAgent: request.headers.get('user-agent') ?? undefined,
        ipAddress: getClientIp(request),
      },
    );

    await logAction({
      userId: acceptedUser.id,
      action: 'user.invite_accepted',
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    const response = jsonResponse({
      user: {
        id: acceptedUser.id,
        email: acceptedUser.email,
        name: acceptedUser.name,
        role: acceptedUser.role,
        emailVerified: true,
      },
      ...tokens,
    });
    setRefreshTokenCookie(response, refreshToken);
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
