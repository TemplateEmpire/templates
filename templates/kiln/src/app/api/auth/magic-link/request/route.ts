import { NextRequest } from 'next/server';
import { notFound } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { and, eq, isNull } from 'drizzle-orm';
import { magicLinkRequestSchema } from '@/validators/auth.schema';
import { db } from '@/lib/db';
import { users, magicLinks } from '@/lib/db/schema';
import { generateToken, hashToken } from '@/lib/auth/hash';
import { sendEmail, magicLinkEmail } from '@/lib/email';
import { handleApiError, timingSafeResponse, readJsonBody } from '@/lib/api-utils';
import { rateLimitResponse, rateLimitSubjectResponse, RATE_LIMITS } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

interface DeferredMagicLinkEmail {
  to: string;
  loginUrl: string;
}

export async function POST(request: NextRequest) {
  if (!SITE_CONFIG.auth.allowMagicLink) notFound();
  const startTime = Date.now();
  let deferredEmail: DeferredMagicLinkEmail | null = null;
  try {
    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, 'auth:magic-link');
    if (limited) return limited;

    const body = await readJsonBody(request);
    const { email } = magicLinkRequestSchema.parse(body);
    const subjectLimited = await rateLimitSubjectResponse(
      email,
      RATE_LIMITS.auth,
      'auth:magic-link',
    );
    if (subjectLimited) return subjectLimited;

    // Always return 200 to prevent email enumeration
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)))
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
      deferredEmail = { to: email, loginUrl: `${appUrl}/magic-link/verify?token=${token}` };
    }

    // Timing-safe: ensures consistent response time regardless of code path
    const response = await timingSafeResponse(startTime, {
      message: 'If an account exists, a login link has been sent',
    });
    if (deferredEmail) {
      const emailContent = magicLinkEmail(deferredEmail.loginUrl);
      void sendEmail({ to: deferredEmail.to, ...emailContent }).catch((err) => {
        logger.error({ err }, 'Failed to send magic link email');
      });
    }
    return response;
  } catch (error) {
    return handleApiError(error, request);
  }
}
