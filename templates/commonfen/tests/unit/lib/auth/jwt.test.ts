// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { signAccessToken, verifyAccessToken } from '@/lib/auth/jwt';

describe('JWT', () => {
  it('signs and verifies access token', async () => {
    const payload = { userId: 'test-id', role: 'user', emailVerified: true };
    const token = await signAccessToken(payload);
    expect(typeof token).toBe('string');
    const decoded = await verifyAccessToken(token);
    expect(decoded.userId).toBe('test-id');
    expect(decoded.role).toBe('user');
  });

  it('rejects tampered tokens', async () => {
    const token = await signAccessToken({ userId: 'test', role: 'user', emailVerified: true });
    await expect(verifyAccessToken(token + 'tampered')).rejects.toThrow();
  });
});
