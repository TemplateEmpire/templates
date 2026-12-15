import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { and, eq, isNull } from 'drizzle-orm';
import { forgotPasswordSchema } from '@/validators/auth.schema';
import { db } from '@/lib/db';
import { users, emailVerifications } from '@/lib/db/schema';
import { generateToken, hashToken } from '@/lib/auth/hash';
import { sendEmail, verificationEmail } from '@/lib/email';
import { handleApiError, timingSafeResponse, readJsonBody } from '@/lib/api-utils';
import { rateLimitResponse, rateLimitSubjectResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

interface DeferredVerificationEmail {
  to: string;
  verifyUrl: string;
}

export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowEmailVerification) notFound();
  const startTime = Date.now();
  let deferredEmail: DeferredVerificationEmail | null = null;
  try {
    const blocked = await rateLimitResponse(request, RATE_LIMITS.auth, 'resend-verification');
    if (blocked) return blocked;

    const body = await readJsonBody(request);
    // Reuse forgotPasswordSchema: same shape (just email).
    const { email } = forgotPasswordSchema.parse(body);
    const subjectLimited = await rateLimitSubjectResponse(
      email,
      RATE_LIMITS.auth,
      'resend-verification',
    );
    if (subjectLimited) return subjectLimited;

    // Always return 200 to prevent email enumeration.
    const [user] = await db
      .select({ id: users.id, emailVerified: users.emailVerified })
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)))
      .limit(1);

    if (user && !user.emailVerified) {
      const token = generateToken();
      const now = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      await db.transaction(async (tx) => {
        await tx.delete(emailVerifications).where(eq(emailVerifications.userId, user.id));

        await tx.insert(emailVerifications).values({
          id: uuidv4(),
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt,
          createdAt: now,
        });
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
      deferredEmail = { to: email, verifyUrl: `${appUrl}/verify-email?token=${token}` };
    }

    const response = await timingSafeResponse(startTime, {
      message: 'If your email is unverified, a verification link has been sent',
    });
    if (deferredEmail) {
      const emailContent = verificationEmail(deferredEmail.verifyUrl);
      void sendEmail({ to: deferredEmail.to, ...emailContent }).catch((err) => {
        logger.error({ err }, 'Failed to send verification email');
      });
    }
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
