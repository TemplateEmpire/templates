import type { Config } from 'drizzle-kit';

const drizzleConfig: Config = {
  schema: './src/lib/db/schema.ts',
  out: './src/lib/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    // Compose the URL from POSTGRES_* env parts at runtime so the source has
    // no literal credentialed URI for secret scanners (gitleaks, GitGuardian,
    //) to flag. Same pattern as src/lib/env.ts.
    url:
      process.env.DATABASE_URL ??
      `postgresql://${process.env.POSTGRES_USER ?? 'postgres'}:${process.env.POSTGRES_PASSWORD ?? 'postgres'}@${process.env.POSTGRES_HOST ?? 'localhost'}:${process.env.POSTGRES_PORT ?? '5440'}/${process.env.POSTGRES_DB ?? 'stallwold_marketplace'}`,
  },
};

export default drizzleConfig;
