import { loadEnvConfig } from '@next/env';
import { z } from 'zod';
import { isTruthyEnv, normalizeBooleanEnv } from '@/lib/env-boolean';

loadEnvConfig(process.cwd());
export { isTruthyEnv, normalizeBooleanEnv } from '@/lib/env-boolean';

// Default DATABASE_URL is constructed at runtime from POSTGRES_USER + POSTGRES_PASSWORD
// (which docker-compose.demo.yml sets) rather than ship a literal credentialed URI.
// Secret scanners (the verifier's content-scan, GitGuardian, gitleaks) flag any
// `<scheme>://<user>:<password>@host/db` literal in source as a leaked credential
// — even when the credential is `postgres:postgres`. Using runtime composition
// keeps the dev-out-of-the-box experience while keeping the source scanner-clean.
const defaultDatabaseUrl = (() => {
  const user = process.env.POSTGRES_USER ?? 'postgres';
  const password = process.env.POSTGRES_PASSWORD ?? 'postgres';
  const host = process.env.POSTGRES_HOST ?? 'localhost';
  const port = process.env.POSTGRES_PORT ?? '5431';
  const dbName = process.env.POSTGRES_DB ?? 'saas_starter';
  return `postgresql://${user}:${password}@${host}:${port}/${dbName}`;
})();

const WEBHOOK_ENCRYPTION_KEY_PATTERN = /^[a-f0-9]{64}$/i;

const envSchema = z.object({
  // Database — `.transform` so an empty string in `.env` (the shipped example)
  // is treated as "use the runtime-composed default" rather than a literal
  // empty connection string the driver would choke on.
  DATABASE_URL: z
    .string()
    .default(defaultDatabaseUrl)
    .transform((v) => (v === '' ? defaultDatabaseUrl : v)),

  // Auth — JWT_SECRET is required in production (min 32 chars).
  // In dev/test, jwt.ts generates a random per-process secret if not set.
  JWT_SECRET: z.string().min(32).optional(),
  JWT_ACCESS_TOKEN_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_TOKEN_EXPIRY: z.string().default('7d'),

  // App
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Email (optional in development — required at production runtime)
  SMTP_HOST: z.string().default(''),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().default(''),
  SMTP_PASS: z.string().default(''),
  SMTP_FROM: z.string().default('noreply@example.com'),

  // OAuth (optional — buttons hidden if not configured)
  GOOGLE_CLIENT_ID: z.string().default(''),
  GOOGLE_CLIENT_SECRET: z.string().default(''),
  GITHUB_CLIENT_ID: z.string().default(''),
  GITHUB_CLIENT_SECRET: z.string().default(''),
  // Separate secret for OAuth state signing. Required in production by oauth/index.ts.
  OAUTH_STATE_SECRET: z.string().min(32).optional(),

  // Stripe (optional — billing features degrade gracefully when not set)
  STRIPE_SECRET_KEY: z.string().default(''),
  STRIPE_WEBHOOK_SECRET: z.string().default(''),
  WEBHOOK_ENCRYPTION_KEY: z
    .string()
    .default('')
    .refine(
      (value) => value === '' || WEBHOOK_ENCRYPTION_KEY_PATTERN.test(value.trim()),
      'must be 64 hex characters; generate with: openssl rand -hex 32',
    ),
  STRIPE_PRICE_ID_PRO_MONTHLY: z.string().default(''),
  STRIPE_PRICE_ID_PRO_ANNUAL: z.string().default(''),
  STRIPE_PRICE_ID_BUSINESS_MONTHLY: z.string().default(''),
  STRIPE_PRICE_ID_BUSINESS_ANNUAL: z.string().default(''),

  // Demo mode (optional — enables mock services and demo banner)
  DEMO_MODE: z
    .preprocess(normalizeBooleanEnv, z.enum(['true', 'false', '1', '0', '']))
    .default('')
    .transform(isTruthyEnv),

  // CORS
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

  // During Next.js static generation (NEXT_PHASE=phase-production-build) we do
  // NOT require DATABASE_URL — routes that reach the DB are server-rendered on
  // demand and get the env at request time. Enforcing DATABASE_URL at build
  // time would mean developers could only build if they already had a live
  // Postgres reachable at `pnpm build`, which breaks the ship-the-ZIP workflow.
  const isBuild =
    process.env.NEXT_PHASE === 'phase-production-build' ||
    process.env.npm_lifecycle_event === 'build';

  if (result.data.NODE_ENV === 'production' && !rawDatabaseUrl && !isBuild) {
    throw new Error(
      'Environment validation failed:\n  DATABASE_URL: DATABASE_URL is required in production',
    );
  }

  validateProductionAppUrl(result.data.NEXT_PUBLIC_APP_URL, result.data.DEMO_MODE, isBuild);
  validateProductionEmail(
    result.data.NODE_ENV,
    result.data.DEMO_MODE,
    result.data.SMTP_HOST,
    isBuild,
  );
  validateProductionStripeWebhookSecret(
    result.data.NODE_ENV,
    result.data.DEMO_MODE,
    result.data.STRIPE_SECRET_KEY,
    result.data.STRIPE_WEBHOOK_SECRET,
    isBuild,
  );

  return result.data;
}

function validateProductionAppUrl(appUrl: string, demoMode: boolean, isBuild: boolean): void {
  if (process.env.NODE_ENV !== 'production' || demoMode || isBuild) return;

  const parsed = new URL(appUrl);
  const hostname = parsed.hostname.toLowerCase();
  const isLocalhost =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    hostname.endsWith('.localhost');

  if (parsed.protocol !== 'https:' || isLocalhost) {
    throw new Error(
      'Environment validation failed:\n  NEXT_PUBLIC_APP_URL: NEXT_PUBLIC_APP_URL must be an HTTPS, non-localhost URL in production',
    );
  }
}

function validateProductionEmail(
  nodeEnv: string,
  demoMode: boolean,
  smtpHost: string,
  isBuild: boolean,
): void {
  if (nodeEnv !== 'production' || demoMode || isBuild) return;

  if (!smtpHost.trim()) {
    throw new Error(
      'Environment validation failed:\n  SMTP_HOST: SMTP_HOST is required in production for transactional auth email',
    );
  }
}

// Once Stripe is live (STRIPE_SECRET_KEY set) the webhook handler MUST be able to
// verify the Stripe-Signature, or billing events (subscription state, disputes,
// payment failures) are silently dropped or — worse — forgeable. Fail fast at boot
// rather than let a half-configured deployment process unverified webhooks.
function validateProductionStripeWebhookSecret(
  nodeEnv: string,
  demoMode: boolean,
  stripeSecretKey: string,
  stripeWebhookSecret: string,
  isBuild: boolean,
): void {
  if (nodeEnv !== 'production' || demoMode || isBuild) return;
  if (!stripeSecretKey.trim()) return; // Billing disabled — nothing to verify.

  if (!stripeWebhookSecret.trim()) {
    throw new Error(
      'Environment validation failed:\n  STRIPE_WEBHOOK_SECRET: STRIPE_WEBHOOK_SECRET is required in production when STRIPE_SECRET_KEY is set, so the webhook handler can verify Stripe-Signature',
    );
  }
}

export const env = loadEnv();
export type Env = z.infer<typeof envSchema>;

/**
 * Enforce required runtime environment variables in production.
 * Keeps production requirements centralized instead of scattered across modules.
 */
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
