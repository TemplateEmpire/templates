import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { verifyTokenSchema } from '@/validators/auth.schema';
import { db } from '@/lib/db';
import { users, emailVerifications } from '@/lib/db/schema';
import { hashToken } from '@/lib/auth/hash';
import { createSession } from '@/lib/auth/session';
import { setRefreshTokenCookie } from '@/lib/auth/cookie';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { AppError } from '@/lib/errors';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { SITE_CONFIG } from '@/lib/site-config';

export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowEmailVerification) notFound();
  try {
    const blocked = await rateLimitResponse(request, RATE_LIMITS.auth, 'verify-email');
    if (blocked) return blocked;

    const body = await request.json();
    const { token } = verifyTokenSchema.parse(body);

    const tokenHash = hashToken(token);
    const [verification] = await db
      .select()
      .from(emailVerifications)
      .where(eq(emailVerifications.tokenHash, tokenHash))
      .limit(1);

    if (!verification || new Date(verification.expiresAt) < new Date()) {
      throw new AppError('INVALID_TOKEN', 'Verification token is invalid or expired', 400);
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, verification.userId))
      .limit(1);

    if (!user || user.deletedAt) {
      throw new AppError('INVALID_TOKEN', 'User not found', 400);
    }

    if (user.emailVerified) {
      throw new AppError('ALREADY_VERIFIED', 'Email is already verified', 422);
    }

    // Atomic: mark email verified + clean up tokens
    const now = new Date().toISOString();
    await db.transaction(async (tx) => {
      await tx.update(users)
        .set({ emailVerified: true, updatedAt: now })
        .where(eq(users.id, user.id));

      await tx.delete(emailVerifications)
        .where(eq(emailVerifications.userId, user.id));
    });

    // Mint a fresh session so the new access token reflects emailVerified=true
    // immediately — otherwise the caller would need to wait for the next refresh
    // cycle before mutating endpoints (requireVerifiedSession) accept them.
    const { refreshToken, ...tokens } = await createSession(
      { id: user.id, role: user.role, emailVerified: true },
      { userAgent: request.headers.get('user-agent') ?? undefined },
    );

    const response = jsonResponse({
      message: 'Email verified successfully',
      ...tokens,
    });
    setRefreshTokenCookie(response, refreshToken);
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
