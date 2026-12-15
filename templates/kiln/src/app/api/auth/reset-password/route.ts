import { NextRequest } from 'next/server';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { resetPasswordSchema } from '@/validators/auth.schema';
import { db } from '@/lib/db';
import { users, passwordResets, sessions } from '@/lib/db/schema';
import { hashPassword, hashToken } from '@/lib/auth/hash';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { AppError } from '@/lib/errors';
import {
  rateLimitResponse,
  rateLimitSubjectResponse,
  RATE_LIMITS,
  getClientIp,
} from '@/lib/rate-limit';
import { logAction } from '@/services/audit.service';

export async function POST(request: NextRequest) {
  try {
    const blocked = await rateLimitResponse(request, RATE_LIMITS.auth, 'reset-password');
    if (blocked) return blocked;

    const body = await readJsonBody(request);
    const { token, password } = resetPasswordSchema.parse(body);
    const tokenLimited = await rateLimitSubjectResponse(token, RATE_LIMITS.auth, 'reset-password');
    if (tokenLimited) return tokenLimited;

    const tokenHash = hashToken(token);
    const newHash = await hashPassword(password);
    const now = new Date().toISOString();
    let resetUserId: string | null = null;

    // Atomic claim: only one concurrent request can mark an unused, unexpired
    // reset token as used. The password/session writes use the claimed userId.
    await db.transaction(async (tx) => {
      const [resetRecord] = await tx
        .update(passwordResets)
        .set({ usedAt: now })
        .where(
          and(
            eq(passwordResets.tokenHash, tokenHash),
            isNull(passwordResets.usedAt),
            sql`${passwordResets.expiresAt} > CURRENT_TIMESTAMP`,
          ),
        )
        .returning({ userId: passwordResets.userId });

      if (!resetRecord) {
        throw new AppError('INVALID_TOKEN', 'Reset token is invalid or expired', 400);
      }

      resetUserId = resetRecord.userId;

      const updatedUsers = await tx
        .update(users)
        .set({ passwordHash: newHash, updatedAt: now })
        .where(and(eq(users.id, resetRecord.userId), isNull(users.deletedAt)))
        .returning({ id: users.id });

      if (updatedUsers.length === 0) {
        throw new AppError('INVALID_TOKEN', 'Reset token is invalid or expired', 400);
      }

      await tx.delete(sessions).where(eq(sessions.userId, resetRecord.userId));
    });

    await logAction({
      userId: resetUserId,
      action: 'user.password.reset',
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse({ message: 'Password reset successfully' });
  } catch (error) {
    return handleApiError(error, request);
  }
}
