import { describe, it, expect, vi, afterEach } from 'vitest';

describe('env', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.resetModules();
  });

  it('parses valid environment variables', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
    const { env } = await import('@/lib/env');
    expect(env.DATABASE_URL).toBe('file:./dev.db');
    expect(env.JWT_SECRET).toBe('test-secret-that-is-at-least-32-characters-long!!');
  });

  it('applies defaults for optional variables', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    const { env } = await import('@/lib/env');
    expect(env.SMTP_FROM).toBe('noreply@example.com');
    expect(env.SMTP_PORT).toBe(587);
    expect(env.CORS_ORIGINS).toBe('http://localhost:3000');
  });

  it('allows missing JWT_SECRET (optional: dev fallback in jwt.ts)', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    delete process.env.JWT_SECRET;
    const { env } = await import('@/lib/env');
    expect(env.JWT_SECRET).toBeUndefined();
  });

  it('parses canonical Stripe business price variables', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.STRIPE_PRICE_ID_BUSINESS_MONTHLY = 'price_business_monthly';
    process.env.STRIPE_PRICE_ID_BUSINESS_ANNUAL = 'price_business_annual';

    const { env } = await import('@/lib/env');
    expect(env.STRIPE_PRICE_ID_BUSINESS_MONTHLY).toBe('price_business_monthly');
    expect(env.STRIPE_PRICE_ID_BUSINESS_ANNUAL).toBe('price_business_annual');
    expect((env as Record<string, unknown>).STRIPE_PUBLISHABLE_KEY).toBeUndefined();
    expect((env as Record<string, unknown>).STRIPE_PRICE_ID_BIZ_MONTHLY).toBeUndefined();
    expect((env as Record<string, unknown>).STRIPE_PRICE_ID_BIZ_ANNUAL).toBeUndefined();
  });

  it('throws on JWT_SECRET shorter than 32 chars', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'too-short';
    await expect(import('@/lib/env')).rejects.toThrow('32 characters');
  });

  it('throws when the public app url is invalid', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.NEXT_PUBLIC_APP_URL = 'not-a-url';

    await expect(import('@/lib/env')).rejects.toThrow('NEXT_PUBLIC_APP_URL');
  });

  it('normalizes quoted DEMO_MODE values', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.DEMO_MODE = '"TRUE"';
    const { env } = await import('@/lib/env');
    expect(env.DEMO_MODE).toBe(true);
  });

  it('treats blank DEMO_MODE values as disabled', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.DEMO_MODE = '   ';

    const { env } = await import('@/lib/env');
    expect(env.DEMO_MODE).toBe(false);
  });

  it('exposes the same boolean parser for runtime side-effect guards', async () => {
    const { isTruthyEnv } = await import('@/lib/env-boolean');

    expect(isTruthyEnv('true')).toBe(true);
    expect(isTruthyEnv('"1"')).toBe(true);
    expect(isTruthyEnv(' false ')).toBe(false);
    expect(isTruthyEnv('')).toBe(false);
  });

  it('throws in production when DATABASE_URL is missing', async () => {
    delete process.env.DATABASE_URL;
    vi.stubEnv('NODE_ENV', 'production');
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.NEXT_PUBLIC_APP_URL = 'https://app.example.com';
    await expect(import('@/lib/env')).rejects.toThrow('DATABASE_URL is required in production');
  });

  it('throws in production runtime when SMTP_HOST is missing', async () => {
    process.env.DATABASE_URL = 'file:./prod.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.NEXT_PUBLIC_APP_URL = 'https://app.example.com';
    delete process.env.SMTP_HOST;
    vi.stubEnv('NODE_ENV', 'production');

    await expect(import('@/lib/env')).rejects.toThrow(
      'SMTP_HOST is required in production for transactional auth email',
    );
  });

  it('allows production env validation to pass when DATABASE_URL is present', async () => {
    process.env.DATABASE_URL = 'file:./prod.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.NEXT_PUBLIC_APP_URL = 'https://app.example.com';
    process.env.SMTP_HOST = 'smtp.example.com';
    vi.stubEnv('NODE_ENV', 'production');

    const { env } = await import('@/lib/env');
    expect(env.DATABASE_URL).toBe('file:./prod.db');
  });

  it('rejects localhost app URLs in production runtime', async () => {
    process.env.DATABASE_URL = 'file:./prod.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
    vi.stubEnv('NODE_ENV', 'production');

    await expect(import('@/lib/env')).rejects.toThrow(
      'NEXT_PUBLIC_APP_URL must be an HTTPS, non-localhost URL in production',
    );
  });

  it('allows localhost app URLs during production builds', async () => {
    process.env.DATABASE_URL = 'file:./prod.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
    process.env.npm_lifecycle_event = 'build';
    vi.stubEnv('NODE_ENV', 'production');

    const { env } = await import('@/lib/env');
    expect(env.NEXT_PUBLIC_APP_URL).toBe('http://localhost:3000');
  });

  it('requires named env vars only in production', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    vi.stubEnv('NODE_ENV', 'development');

    const { requireProductionEnvVars } = await import('@/lib/env');
    expect(() => requireProductionEnvVars(['OAUTH_STATE_SECRET'])).not.toThrow();
  });

  it('throws when required production env vars are missing', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.NEXT_PUBLIC_APP_URL = 'https://app.example.com';
    process.env.SMTP_HOST = 'smtp.example.com';
    vi.stubEnv('NODE_ENV', 'production');
    delete process.env.OAUTH_STATE_SECRET;

    const { requireProductionEnvVars } = await import('@/lib/env');
    expect(() => requireProductionEnvVars(['OAUTH_STATE_SECRET'])).toThrow(
      'Missing required production env vars: OAUTH_STATE_SECRET',
    );
  });

  it('passes when required production env vars are present', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.NEXT_PUBLIC_APP_URL = 'https://app.example.com';
    process.env.SMTP_HOST = 'smtp.example.com';
    vi.stubEnv('NODE_ENV', 'production');
    process.env.OAUTH_STATE_SECRET = 'oauth-state-secret-that-is-long-enough';

    const { requireProductionEnvVars } = await import('@/lib/env');
    expect(() => requireProductionEnvVars(['OAUTH_STATE_SECRET'])).not.toThrow();
  });
});
