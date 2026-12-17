import { NextRequest } from 'next/server';
import { requireSession, type SessionUser } from '@/lib/auth/get-session';
import { ForbiddenError } from '@/lib/errors';

/**
 * Require the authenticated user to have a specific role.
 * Use in route handlers for admin-only or role-restricted endpoints.
 *
 * @example
 * export async function GET(request: NextRequest) {
 *   const session = await requireRole(request, 'admin');
 *   // ... admin-only logic
 * }
 */
export async function requireRole(
  request: NextRequest,
  ...roles: string[]
): Promise<SessionUser> {
  const session = await requireSession(request);

  if (!roles.includes(session.role)) {
    throw new ForbiddenError('Insufficient permissions');
  }

  return session;
}
