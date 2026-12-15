import { afterEach, describe, expect, it, vi } from 'vitest';

describe('webhook secret encryption key validation', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('rejects weak dedicated webhook encryption keys in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('WEBHOOK_ENCRYPTION_KEY', 'abc');
    const { encryptSecret } = await import('@/services/integration.security');

    expect(() => encryptSecret('secret')).toThrow(/64 hex characters/);
  });

  it('round-trips secrets with a 64-hex production encryption key', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('WEBHOOK_ENCRYPTION_KEY', 'a'.repeat(64));
    const { decryptSecret, encryptSecret } = await import('@/services/integration.security');

    expect(decryptSecret(encryptSecret('secret'))).toBe('secret');
  });
});
