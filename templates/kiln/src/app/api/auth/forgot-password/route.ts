import { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { and, eq, isNull } from 'drizzle-orm';
import { forgotPasswordSchema } from '@/validators/auth.schema';
import { db } from '@/lib/db';
import { users, passwordResets } from '@/lib/db/schema';
import { generateToken, hashToken } from '@/lib/auth/hash';
import { sendEmail, passwordResetEmail } from '@/lib/email';
import { handleApiError, timingSafeResponse, readJsonBody } from '@/lib/api-utils';
import { rateLimitResponse, rateLimitSubjectResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';

interface DeferredPasswordResetEmail {
  to: string;
  resetUrl: string;
}

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let deferredEmail: DeferredPasswordResetEmail | null = null;
  try {
    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.passwordReset,
      'auth:forgot-password',
    );
    if (limited) return limited;

    const body = await readJsonBody(request);
    const { email } = forgotPasswordSchema.parse(body);
    const subjectLimited = await rateLimitSubjectResponse(
      email,
      RATE_LIMITS.passwordReset,
      'auth:forgot-password',
    );
    if (subjectLimited) return subjectLimited;

    // Always return 200 to prevent email enumeration
    const [user] = await db
      .select({ id: users.id, emailVerified: users.emailVerified })
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)))
      .limit(1);

    if (user?.emailVerified) {
      const token = generateToken();
      const now = new Date().toISOString();
      // 15 min TTL per OWASP ASVS 2.5.1 -- short-lived credential that
      // grants password-reset capability if the email is ever forwarded.
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      // Cleanup old tokens before inserting new one (prevents accumulation)
      await db.transaction(async (tx) => {
        await tx.delete(passwordResets).where(eq(passwordResets.userId, user.id));
        await tx.insert(passwordResets).values({
          id: uuidv4(),
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt,
          createdAt: now,
        });
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
      deferredEmail = { to: email, resetUrl: `${appUrl}/reset-password?token=${token}` };
    }

    // Timing-safe: ensures consistent response time regardless of code path
    const response = await timingSafeResponse(startTime, {
      message: 'If an account exists, a reset link has been sent',
    });
    if (deferredEmail) {
      const emailContent = passwordResetEmail(deferredEmail.resetUrl);
      void sendEmail({ to: deferredEmail.to, ...emailContent }).catch((err) => {
        logger.error({ err }, 'Failed to send password reset email');
      });
    }
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
