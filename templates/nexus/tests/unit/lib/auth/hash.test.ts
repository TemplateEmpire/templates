import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, hashToken, generateToken } from '@/lib/auth/hash';

describe('hashPassword', () => {
  it('hashes and verifies password', async () => {
    const hash = await hashPassword('SecureP@ss123!');
    expect(hash).not.toBe('SecureP@ss123!');
    expect(await verifyPassword('SecureP@ss123!', hash)).toBe(true);
    expect(await verifyPassword('wrong', hash)).toBe(false);
  });
});

describe('hashToken', () => {
  it('produces consistent SHA-256 hash', async () => {
    const hash1 = hashToken('test-token');
    const hash2 = hashToken('test-token');
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64);
  });
});

describe('generateToken', () => {
  it('produces unique hex tokens', async () => {
    const t1 = generateToken();
    const t2 = generateToken();
    expect(t1).not.toBe(t2);
    expect(t1).toMatch(/^[0-9a-f]{64}$/);
  });
});

