import { NextRequest } from 'next/server';
import { and, eq, isNull } from 'drizzle-orm';
import { requireSession } from '@/lib/auth/get-session';
import { changePasswordSchema } from '@/validators/auth.schema';
import { hashPassword } from '@/lib/auth/hash';
import { assertCurrentPassword, assertFreshInteractiveSession } from '@/lib/auth/reauth';
import { handleApiError, jsonResponse, readJsonBody } from '@/lib/api-utils';
import { AppError } from '@/lib/errors';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { db } from '@/lib/db';
import { users, sessions } from '@/lib/db/schema';
import { logAction } from '@/services/audit.service';

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const limited = await rateLimitResponse(
      request,
      RATE_LIMITS.auth,
      `password-change:${session.userId}`,
    );
    if (limited) return limited;

    const body = await readJsonBody(request);
    const { currentPassword, newPassword } = changePasswordSchema.parse(body);

    // Fetch user's current password hash
    const [user] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(and(eq(users.id, session.userId), isNull(users.deletedAt)))
      .limit(1);

    if (!user) {
      throw new AppError('USER_NOT_FOUND', 'User not found', 404);
    }

    const existingPasswordHash = user.passwordHash;
    const isFirstPassword = existingPasswordHash === null;
    if (isFirstPassword) {
      await assertFreshInteractiveSession({
        userId: session.userId,
        sessionId: session.sessionId,
        message: 'Sign in again before setting a password.',
      });
    } else {
      if (!currentPassword) {
        throw new AppError('CURRENT_PASSWORD_REQUIRED', 'Current password is required', 400);
      }

      await assertCurrentPassword({
        userId: session.userId,
        password: currentPassword,
        passwordHash: existingPasswordHash,
      });
    }

    // Hash and update
    const newHash = await hashPassword(newPassword);
    const now = new Date().toISOString();

    // Atomic: update password + revoke all sessions
    await db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({ passwordHash: newHash, updatedAt: now })
        .where(and(eq(users.id, session.userId), isNull(users.deletedAt)));

      // Invalidate all sessions. New access tokens carry sessionId and are
      // rejected once their backing session row is gone; older tokens without
      // sessionId claims age out by their short TTL.
      await tx.delete(sessions).where(eq(sessions.userId, session.userId));
    });

    await logAction({
      userId: session.userId,
      action: 'user.password.change',
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse({
      message: isFirstPassword ? 'Password set successfully' : 'Password changed successfully',
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
