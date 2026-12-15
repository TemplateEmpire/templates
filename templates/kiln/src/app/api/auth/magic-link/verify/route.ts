import { NextRequest, NextResponse } from 'next/server';
import { notFound } from 'next/navigation';
import { and, eq, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/lib/db';
import { users, magicLinks } from '@/lib/db/schema';
import { hashToken } from '@/lib/auth/hash';
import { createSession } from '@/lib/auth/session';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { setRefreshTokenCookie } from '@/lib/auth/cookie';
import { AppError } from '@/lib/errors';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { SITE_CONFIG } from '@/lib/site-config';
import { logAction } from '@/services/audit.service';

const magicLinkVerifySchema = z.object({
  token: z
    .string()
    .length(64)
    .regex(/^[a-f0-9]{64}$/),
});

export async function GET(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowMagicLink) notFound();
  try {
    const blocked = await rateLimitResponse(
      request,
      RATE_LIMITS.auth,
      'magic-link-verify-redirect',
    );
    if (blocked) return blocked;

    const { token } = magicLinkVerifySchema.parse({
      token: request.nextUrl.searchParams.get('token'),
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const verifyUrl = new URL('/magic-link/verify', appUrl);
    verifyUrl.searchParams.set('token', token);
    return NextResponse.redirect(verifyUrl, 302);
  } catch (error) {
    return handleApiError(error, request);
  }
}

export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowMagicLink) notFound();
  try {
    const blocked = await rateLimitResponse(request, RATE_LIMITS.auth, 'magic-link-verify');
    if (blocked) return blocked;

    const { token } = magicLinkVerifySchema.parse(await readJsonBody(request));
    const tokenHash = hashToken(token);
    const now = new Date().toISOString();

    // Atomically claim the token: UPDATE ... WHERE usedAt IS NULL prevents concurrent reuse.
    // The SELECT and mark-used happen in the same transaction so no two requests can both
    // pass the validity check before either commits.
    let magicLink: typeof magicLinks.$inferSelect | undefined;
    let user: typeof users.$inferSelect | undefined;

    await db.transaction(async (tx) => {
      const [link] = await tx
        .select()
        .from(magicLinks)
        .where(eq(magicLinks.tokenHash, tokenHash))
        .limit(1);

      if (!link || link.usedAt || new Date(link.expiresAt) < new Date()) {
        throw new AppError('INVALID_TOKEN', 'Magic link is invalid or expired', 400);
      }

      // Claim the token atomically -- only succeeds if usedAt is still NULL.
      const claimed = await tx
        .update(magicLinks)
        .set({ usedAt: now })
        .where(and(eq(magicLinks.id, link.id), isNull(magicLinks.usedAt)))
        .returning({ id: magicLinks.id });

      if (claimed.length === 0) {
        throw new AppError('INVALID_TOKEN', 'Magic link is invalid or expired', 400);
      }

      magicLink = link;

      const [foundUser] = await tx
        .select()
        .from(users)
        .where(and(eq(users.id, link.userId), isNull(users.deletedAt)))
        .limit(1);

      if (!foundUser) {
        throw new AppError('INVALID_TOKEN', 'User not found', 400);
      }

      if (!foundUser.emailVerified) {
        await tx
          .update(users)
          .set({ emailVerified: true, updatedAt: now })
          .where(and(eq(users.id, foundUser.id), isNull(users.deletedAt)));
      }

      user = foundUser;
    });

    if (!magicLink || !user) {
      throw new AppError('INVALID_TOKEN', 'Magic link is invalid or expired', 400);
    }

    const { refreshToken, ...tokens } = await createSession(
      { id: user.id, role: user.role },
      { userAgent: request.headers.get('user-agent') ?? undefined },
    );
    await logAction({
      userId: user.id,
      action: 'user.login',
      details: { method: 'magic_link' },
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    const payload = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        emailVerified: true,
      },
      ...tokens,
    };

    const response = jsonResponse(payload);
    setRefreshTokenCookie(response, refreshToken);
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
