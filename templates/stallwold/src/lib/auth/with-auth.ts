import { NextRequest, NextResponse } from 'next/server';
import { requireSession, type SessionUser } from '@/lib/auth/get-session';
import { handleApiError } from '@/lib/api-utils';

type AuthenticatedHandler = (
  request: NextRequest,
  session: SessionUser,
) => Promise<NextResponse>;

/**
 * Wraps an API route handler to enforce authentication.
 * The middleware already checks for a Bearer token header on protected routes,
 * but this wrapper validates the token and provides the decoded session.
 *
 * Usage:
 *   export const GET = withAuth(async (request, session) => {
 *     // session.userId and session.role are guaranteed here
 *     return NextResponse.json({ userId: session.userId });
 *   });
 */
export function withAuth(handler: AuthenticatedHandler) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      const session = await requireSession(request);
      return handler(request, session);
    } catch (error) {
      return handleApiError(error);
    }
  };
}
