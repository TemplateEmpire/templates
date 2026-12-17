import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { requireSession } from '@/lib/auth/get-session';
import { changePasswordSchema } from '@/validators/auth.schema';
import { verifyPassword, hashPassword } from '@/lib/auth/hash';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { UnauthorizedError, AppError } from '@/lib/errors';
import { rateLimitResponse, RATE_LIMITS, getClientIp } from '@/lib/rate-limit';
import { db } from '@/lib/db';
import { users, sessions } from '@/lib/db/schema';
import { logAction } from '@/services/audit.service';

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const limited = await rateLimitResponse(request, RATE_LIMITS.auth, `password-change:${session.userId}`);
    if (limited) return limited;

    const body = await request.json();
    const { currentPassword, newPassword } = changePasswordSchema.parse(body);

    // Fetch user's current password hash
    const [user] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!user?.passwordHash) {
      throw new AppError(
        'NO_PASSWORD',
        'Account uses social login. Set a password first.',
        400,
      );
    }

    const valid = await verifyPassword(currentPassword, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    // Hash and update
    const newHash = await hashPassword(newPassword);
    const now = new Date().toISOString();

    // Atomic: update password + revoke all sessions
    await db.transaction(async (tx) => {
      await tx.update(users)
        .set({ passwordHash: newHash, updatedAt: now })
        .where(eq(users.id, session.userId));

      // Invalidate all sessions. The current access token (JWT, stateless)
      // remains valid until its 15-min expiry, but all refresh tokens are
      // immediately invalidated — other devices can't get new access tokens.
      await tx.delete(sessions)
        .where(eq(sessions.userId, session.userId));
    });

    await logAction({
      userId: session.userId,
      action: 'user.password.change',
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent'),
    });

    return jsonResponse({ message: 'Password changed successfully' });
  } catch (error) {
    return handleApiError(error, request);
  }
}
