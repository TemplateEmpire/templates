import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { decryptSecret, encryptSecret } from '@/services/integration.security';

describe('integration webhook secret encryption', () => {
  const originalDemoMode = process.env.DEMO_MODE;
  const originalJwtSecret = process.env.JWT_SECRET;
  const originalWebhookKey = process.env.WEBHOOK_ENCRYPTION_KEY;

  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
    process.env.DEMO_MODE = 'false';
    process.env.JWT_SECRET = 'legacy-jwt-secret-with-enough-entropy-for-tests';
    delete process.env.WEBHOOK_ENCRYPTION_KEY;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    if (originalDemoMode === undefined) delete process.env.DEMO_MODE;
    else process.env.DEMO_MODE = originalDemoMode;
    if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalJwtSecret;
    if (originalWebhookKey === undefined) delete process.env.WEBHOOK_ENCRYPTION_KEY;
    else process.env.WEBHOOK_ENCRYPTION_KEY = originalWebhookKey;
  });

  it('keeps the documented JWT_SECRET fallback usable for legacy production webhook secrets', () => {
    const encrypted = encryptSecret('whsec_legacy');

    expect(decryptSecret(encrypted)).toBe('whsec_legacy');
  });
});
