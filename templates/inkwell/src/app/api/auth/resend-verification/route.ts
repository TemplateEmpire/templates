import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { eq } from 'drizzle-orm';
import { forgotPasswordSchema } from '@/validators/auth.schema';
import { db } from '@/lib/db';
import { users, emailVerifications } from '@/lib/db/schema';
import { generateToken, hashToken } from '@/lib/auth/hash';
import { sendEmail, verificationEmail } from '@/lib/email';
import { handleApiError, timingSafeResponse } from '@/lib/api-utils';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowEmailVerification) notFound();
  const startTime = Date.now();
  try {
    const blocked = await rateLimitResponse(request, RATE_LIMITS.auth, 'resend-verification');
    if (blocked) return blocked;

    const body = await request.json();
    // Reuse forgotPasswordSchema — same shape (just email)
    const { email } = forgotPasswordSchema.parse(body);

    // Always return 200 to prevent email enumeration
    const [user] = await db
      .select({ id: users.id, emailVerified: users.emailVerified })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (user && !user.emailVerified) {
      const token = generateToken();
      const now = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24h

      // Delete old tokens + insert new one atomically
      await db.transaction(async (tx) => {
        await tx.delete(emailVerifications)
          .where(eq(emailVerifications.userId, user.id));

        await tx.insert(emailVerifications)
          .values({
            id: uuidv4(),
            userId: user.id,
            tokenHash: hashToken(token),
            expiresAt,
            createdAt: now,
          });
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
      const verifyUrl = `${appUrl}/verify-email?token=${token}`;
      const emailContent = verificationEmail(verifyUrl);
      try {
        await sendEmail({ to: email, ...emailContent });
      } catch (err) {
        // Log but don't throw — must return 200 to preserve anti-enumeration
        logger.error({ err, to: email }, 'Failed to send verification email');
      }
    }

    // Timing-safe: ensures consistent response time regardless of code path
    return timingSafeResponse(startTime, { message: 'If your email is unverified, a verification link has been sent' });
  } catch (error) {
    return handleApiError(error, request);
  }
}
