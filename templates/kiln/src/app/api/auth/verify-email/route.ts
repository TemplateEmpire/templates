import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { and, eq, isNull } from 'drizzle-orm';
import { verifyTokenSchema } from '@/validators/auth.schema';
import { db } from '@/lib/db';
import { users, emailVerifications } from '@/lib/db/schema';
import { hashToken } from '@/lib/auth/hash';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { AppError } from '@/lib/errors';
import { rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { SITE_CONFIG } from '@/lib/site-config';
import { sendEmail, welcomeEmail } from '@/lib/email';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowEmailVerification) notFound();
  try {
    const blocked = await rateLimitResponse(request, RATE_LIMITS.auth, 'verify-email');
    if (blocked) return blocked;

    const body = await readJsonBody(request);
    const { token } = verifyTokenSchema.parse(body);

    const welcomeRecipients: Array<{ email: string; name: string }> = [];
    const now = new Date().toISOString();
    const tokenHash = hashToken(token);
    await db.transaction(async (tx) => {
      const [verification] = await tx
        .delete(emailVerifications)
        .where(eq(emailVerifications.tokenHash, tokenHash))
        .returning();

      if (!verification || new Date(verification.expiresAt) < new Date()) {
        throw new AppError('INVALID_TOKEN', 'Verification token is invalid or expired', 400);
      }

      const [user] = await tx
        .select()
        .from(users)
        .where(and(eq(users.id, verification.userId), isNull(users.deletedAt)))
        .limit(1);

      if (!user) {
        throw new AppError('INVALID_TOKEN', 'User not found', 400);
      }

      if (user.emailVerified) {
        throw new AppError('ALREADY_VERIFIED', 'Email is already verified', 422);
      }

      const [updated] = await tx
        .update(users)
        .set({ emailVerified: true, updatedAt: now })
        .where(and(eq(users.id, user.id), eq(users.emailVerified, false), isNull(users.deletedAt)))
        .returning({ email: users.email, name: users.name });

      if (!updated) {
        throw new AppError('ALREADY_VERIFIED', 'Email is already verified', 422);
      }

      await tx.delete(emailVerifications).where(eq(emailVerifications.userId, user.id));

      welcomeRecipients.push(updated);
    });

    try {
      const recipient = welcomeRecipients[0];
      if (recipient) {
        await sendEmail({ to: recipient.email, ...welcomeEmail(recipient.name) });
      }
    } catch (err) {
      logger.error({ err }, 'Failed to send welcome email after verification');
    }

    return jsonResponse({ message: 'Email verified successfully' });
  } catch (error) {
    return handleApiError(error, request);
  }
}
