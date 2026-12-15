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

  it('allows missing JWT_SECRET (optional - dev fallback in jwt.ts)', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    delete process.env.JWT_SECRET;
    const { env } = await import('@/lib/env');
    expect(env.JWT_SECRET).toBeUndefined();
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

  it('throws in production when DATABASE_URL is missing', async () => {
    delete process.env.DATABASE_URL;
    vi.stubEnv('NODE_ENV', 'production');
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    await expect(import('@/lib/env')).rejects.toThrow('DATABASE_URL is required in production');
  });

  it('allows production env validation to pass when DATABASE_URL is present', async () => {
    process.env.DATABASE_URL = 'file:./prod.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    vi.stubEnv('NODE_ENV', 'production');

    const { env } = await import('@/lib/env');
    expect(env.DATABASE_URL).toBe('file:./prod.db');
  });

  it('requires named env vars only in production', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    vi.stubEnv('NODE_ENV', 'development');

    const { requireProductionEnvVars } = await import('@/lib/env');
    expect(() => requireProductionEnvVars(['WEBHOOK_ENCRYPTION_KEY'])).not.toThrow();
  });

  it('throws when required production env vars are missing', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    vi.stubEnv('NODE_ENV', 'production');
    delete process.env.WEBHOOK_ENCRYPTION_KEY;

    const { requireProductionEnvVars } = await import('@/lib/env');
    expect(() => requireProductionEnvVars(['WEBHOOK_ENCRYPTION_KEY'])).toThrow(
      'Missing required production env vars: WEBHOOK_ENCRYPTION_KEY',
    );
  });

  it('passes when required production env vars are present', async () => {
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    vi.stubEnv('NODE_ENV', 'production');
    process.env.WEBHOOK_ENCRYPTION_KEY = 'webhook-secret-that-is-long-enough';

    const { requireProductionEnvVars } = await import('@/lib/env');
    expect(() => requireProductionEnvVars(['WEBHOOK_ENCRYPTION_KEY'])).not.toThrow();
  });
});

