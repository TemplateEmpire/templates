// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const checkRateLimitMock = vi.hoisted(() => vi.fn());
const resetRateLimitMock = vi.hoisted(() => vi.fn());
const verifyPasswordMock = vi.hoisted(() => vi.fn());

vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: checkRateLimitMock,
  resetRateLimit: resetRateLimitMock,
  RATE_LIMITS: { reauth: { limit: 5, windowMs: 15 * 60 * 1000 } },
}));

vi.mock('@/lib/rate-limit-keys', () => ({
  hashRateLimitUserId: (userId: string) => `hashed-${userId}`,
}));

vi.mock('@/lib/auth/hash', () => ({
  verifyPassword: verifyPasswordMock,
}));

import { assertCurrentPassword } from '@/lib/auth/reauth';

describe('reauth helpers', () => {
  beforeEach(() => {
    checkRateLimitMock.mockReset();
    resetRateLimitMock.mockReset();
    verifyPasswordMock.mockReset();
  });

  it('resets the user-scoped reauth limiter after a valid password', async () => {
    checkRateLimitMock.mockResolvedValue({ allowed: true, remaining: 4, resetMs: 60_000 });
    verifyPasswordMock.mockResolvedValue(true);

    await expect(
      assertCurrentPassword({
        userId: 'user-1',
        password: 'SecureP@ss123!',
        passwordHash: 'hash',
      }),
    ).resolves.toBeUndefined();

    expect(checkRateLimitMock).toHaveBeenCalledWith('reauth:user:hashed-user-1', {
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    expect(resetRateLimitMock).toHaveBeenCalledWith('reauth:user:hashed-user-1');
  });

  it('blocks password verification after the reauth limiter is exhausted', async () => {
    checkRateLimitMock.mockResolvedValue({ allowed: false, remaining: 0, resetMs: 30_000 });

    await expect(
      assertCurrentPassword({
        userId: 'user-1',
        password: 'wrong',
        passwordHash: 'hash',
      }),
    ).rejects.toThrow('Too many reauthentication attempts');

    expect(verifyPasswordMock).not.toHaveBeenCalled();
    expect(resetRateLimitMock).not.toHaveBeenCalled();
  });

  it('does not reset the limiter after an invalid password', async () => {
    checkRateLimitMock.mockResolvedValue({ allowed: true, remaining: 4, resetMs: 60_000 });
    verifyPasswordMock.mockResolvedValue(false);

    await expect(
      assertCurrentPassword({
        userId: 'user-1',
        password: 'wrong',
        passwordHash: 'hash',
      }),
    ).rejects.toThrow('Current password is incorrect');

    expect(resetRateLimitMock).not.toHaveBeenCalled();
  });
});
