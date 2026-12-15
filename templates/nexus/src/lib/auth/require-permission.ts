/**
 * `requirePermission` — admin-route gate built on the Phase 4 B1 RBAC service.
 *
 * Usage in a route handler:
 *
 *   export async function POST(request: NextRequest) {
 *     try {
 *       const { userId } = await requirePermission(request, 'users:invite');
 *       // ... permission-gated work
 *     } catch (error) {
 *       return handleApiError(error, request);
 *     }
 *   }
 *
 * Throws `UnauthorizedError` (401) when there is no session, or
 * `ForbiddenError` (403) when the session user does not have the slug. Both
 * are mapped to JSON responses by `handleApiError`.
 *
 * The helper deliberately does NOT swallow rbac.service errors — if the DB
 * call fails the route handler should bubble that as 500 via `handleApiError`,
 * which preserves the existing observability (correlation id, logger.error).
 */
import { NextRequest } from 'next/server';
import { requireSession, type SessionUser } from '@/lib/auth/get-session';
import { ForbiddenError } from '@/lib/errors';
import { userHasPermission } from '@/services/rbac.service';

export interface RequirePermissionResult {
  userId: string;
  session: SessionUser;
}

export async function requirePermission(
  request: NextRequest,
  permissionSlug: string,
): Promise<RequirePermissionResult> {
  const session = await requireSession(request);
  const allowed = await userHasPermission(session.userId, permissionSlug);
  if (!allowed) {
    throw new ForbiddenError('Insufficient permissions');
  }
  return { userId: session.userId, session };
}
