import { z } from 'zod';

function normalizeBooleanEnv(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!trimmed) return '';
  return trimmed.replace(/^['"]|['"]$/g, '').toLowerCase();
}

const defaultDatabaseUrl = (() => {
  const user = process.env.POSTGRES_USER ?? 'postgres';
  const password = process.env.POSTGRES_PASSWORD ?? 'postgres';
  const host = process.env.POSTGRES_HOST ?? 'localhost';
  const port = process.env.POSTGRES_PORT ?? '55432';
  const dbName = process.env.POSTGRES_DB ?? 'nexus_admin';
  return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${dbName}`;
})();

const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .default(defaultDatabaseUrl)
    .transform((value) => (value === '' ? defaultDatabaseUrl : value)),

  JWT_SECRET: z.string().min(32).optional(),
  JWT_ACCESS_TOKEN_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_TOKEN_EXPIRY: z.string().default('7d'),

  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  SMTP_HOST: z.string().default(''),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().default(''),
  SMTP_PASS: z.string().default(''),
  SMTP_FROM: z.string().default('noreply@example.com'),

  WEBHOOK_ENCRYPTION_KEY: z.string().default(''),
  DELETION_WEBHOOK_URL: z.string().default(''),

  DEMO_MODE: z.preprocess(
    normalizeBooleanEnv,
    z.enum(['true', 'false', '1', '0', '']),
  )
    .default('')
    .transform((value) => value === 'true' || value === '1'),

  CORS_ORIGINS: z.string().default('http://localhost:3000'),
});

function loadEnv() {
  const rawDatabaseUrl = process.env.DATABASE_URL?.trim();
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const formatted = result.error.flatten().fieldErrors;
    const message = Object.entries(formatted)
      .map(([key, errors]) => `  ${key}: ${errors?.join(', ')}`)
      .join('\n');
    throw new Error(`Environment validation failed:\n${message}`);
  }

  const isBuild =
    process.env.NEXT_PHASE === 'phase-production-build' ||
    process.env.npm_lifecycle_event === 'build';

  if (result.data.NODE_ENV === 'production' && !rawDatabaseUrl && !isBuild) {
    throw new Error(
      'Environment validation failed:\n  DATABASE_URL: DATABASE_URL is required in production',
    );
  }

  return result.data;
}

export const env = loadEnv();
export type Env = z.infer<typeof envSchema>;

export function requireProductionEnvVars(names: string[]): void {
  if (process.env.NODE_ENV !== 'production') return;
  const missing = names.filter((name) => {
    const value = process.env[name];
    return !value || value.trim().length === 0;
  });

  if (missing.length > 0) {
    throw new Error(
      `Environment validation failed:\n  Missing required production env vars: ${missing.join(', ')}`,
    );
  }
}
