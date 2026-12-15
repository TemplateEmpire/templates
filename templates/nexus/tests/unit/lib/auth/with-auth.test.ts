// @vitest-environment node
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/with-auth';

const requireSessionMock = vi.hoisted(() => vi.fn());
const handleApiErrorMock = vi.hoisted(() => vi.fn());

vi.mock('@/lib/auth/get-session', () => ({
  requireSession: requireSessionMock,
}));

vi.mock('@/lib/api-utils', () => ({
  handleApiError: handleApiErrorMock,
}));

describe('withAuth', () => {
  beforeEach(async () => {
    requireSessionMock.mockReset();
    handleApiErrorMock.mockReset();
    handleApiErrorMock.mockImplementation((error: unknown) =>
      NextResponse.json(
        {
          error: error instanceof Error ? error.message : 'unknown',
        },
        { status: 401 },
      ),
    );
  });

  it('passes the decoded session into the wrapped handler', async () => {
    requireSessionMock.mockResolvedValue({
      userId: 'user-1',
      role: 'user',
    });

    const handler = withAuth(async (_request, session) =>
      NextResponse.json({
        userId: session.userId,
        role: session.role,
      }),
    );

    const response = await handler(new NextRequest('http://localhost:3000/api/test'));
    const body = (await response.json()) as { userId: string; role: string };

    expect(body).toEqual({
      userId: 'user-1',
      role: 'user',
    });
  });

  it('delegates thrown errors to handleApiError', async () => {
    const authError = new Error('Authentication required');
    requireSessionMock.mockRejectedValue(authError);

    const handler = withAuth(async () => NextResponse.json({ ok: true }));
    const response = await handler(new NextRequest('http://localhost:3000/api/test'));
    const body = (await response.json()) as { error: string };

    expect(handleApiErrorMock).toHaveBeenCalledWith(authError);
    expect(response.status).toBe(401);
    expect(body.error).toBe('Authentication required');
  });
});

