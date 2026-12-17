import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { eq } from 'drizzle-orm';
import { magicLinkRequestSchema } from '@/validators/auth.schema';
import { db } from '@/lib/db';
import { users, magicLinks } from '@/lib/db/schema';
import { generateToken, hashToken } from '@/lib/auth/hash';
import { sendEmail, magicLinkEmail } from '@/lib/email';
import { handleApiError, timingSafeResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowMagicLink) notFound();
  const startTime = Date.now();
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, 'auth:magic-link');
    if (limited) return limited;

    const body = await request.json();
    const { email } = magicLinkRequestSchema.parse(body);

    // Always return 200 to prevent email enumeration
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (user) {
      const token = generateToken();
      const now = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 min

      // Cleanup old tokens before inserting new one (prevents accumulation)
      await db.transaction(async (tx) => {
        await tx.delete(magicLinks).where(eq(magicLinks.userId, user.id));
        await tx.insert(magicLinks).values({
          id: uuidv4(),
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt,
          createdAt: now,
        });
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
      const loginUrl = `${appUrl}/magic-link/verify?token=${token}`;
      const emailContent = magicLinkEmail(loginUrl);
      try {
        await sendEmail({ to: email, ...emailContent });
      } catch (err) {
        // Log but don't throw -- must return 200 to preserve anti-enumeration
        logger.error({ err }, 'Failed to send magic link email');
      }
    }

    // Timing-safe: ensures consistent response time regardless of code path
    return timingSafeResponse(startTime, {
      message: 'If an account exists, a login link has been sent',
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
