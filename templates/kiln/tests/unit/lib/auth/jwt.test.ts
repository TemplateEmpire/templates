// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { signAccessToken, verifyAccessToken } from '@/lib/auth/jwt';

describe('JWT', () => {
  it('signs and verifies access token', async () => {
    const payload = { userId: 'test-id', role: 'user', sessionId: 'session-1' };
    const token = await signAccessToken(payload);
    expect(typeof token).toBe('string');
    const decoded = await verifyAccessToken(token);
    expect(decoded.userId).toBe('test-id');
    expect(decoded.role).toBe('user');
    expect(decoded.sessionId).toBe('session-1');
  });

  it('rejects tampered tokens', async () => {
    const token = await signAccessToken({
      userId: 'test',
      role: 'user',
      sessionId: 'session-1',
    });
    await expect(verifyAccessToken(token + 'tampered')).rejects.toThrow();
  });
});
