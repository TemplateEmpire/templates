# Deployment Guide: Commonfen (Social / Community)

## Prerequisites

- Node.js 22.13 or later in the 22 series
- pnpm 10+: pinned to `10.34.6` via the `packageManager` field; `corepack enable` to use it
- PostgreSQL 15+ (local or managed: Neon, Supabase, RDS, etc.)
- SMTP server for transactional email (optional: logs to console without it)

## Environment

Copy `.env.example` to `.env` and set at minimum:

```env
DATABASE_URL=postgresql://<USER>:<PASSWORD>@<HOST>:5432/<DBNAME>
JWT_SECRET=<random 32+ char string>
OAUTH_STATE_SECRET=<separate random 32+ char string>
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

See the full variable reference in [README.md](README.md#environment-variables).

## Build & Run

```bash
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm build
pnpm start
```

The server listens on `PORT` (default 3000).

## Docker

### Demo (PostgreSQL only: run `pnpm db:migrate` + `pnpm db:seed` yourself afterwards)

```bash
docker compose -f docker-compose.demo.yml up
```

### Production (PostgreSQL, persistent volume)

Create `.env.production` with the production variables:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<random database password>
POSTGRES_DB=commonfen_social
JWT_SECRET=<random 32+ char string>
OAUTH_STATE_SECRET=<separate random 32+ char string>
WEBHOOK_ENCRYPTION_KEY=<random 64 hex chars>
NEXT_PUBLIC_APP_URL=https://your-domain.com
CORS_ORIGINS=https://your-domain.com
```

The compose fallback builds DATABASE_URL from the Postgres variables above. Use a URL-safe or percent-encoded POSTGRES_PASSWORD, or set DATABASE_URL explicitly if your generated password contains URI delimiters such as /, @, #, or ?. Keep POSTGRES_USER=postgres unless you also set DATABASE_URL explicitly.

Do not leave NEXT_PUBLIC_APP_URL as http://localhost:3000 in production. OAuth callbacks, transactional email links, and metadata use this value.

Set `WEBHOOK_ENCRYPTION_KEY` before creating user webhooks or seeding production demo data, then keep it stable; rotating it requires re-encrypting stored webhook secrets. Existing deployments that relied on the legacy JWT-derived key should set `WEBHOOK_ENCRYPTION_KEY` to the current `JWT_SECRET` before upgrading, then rotate `JWT_SECRET` separately only after confirming stored webhook secrets still decrypt.

Then launch compose with that file:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

The production Dockerfile uses a multi-stage build with `node:22-alpine` and Next.js standalone output for minimal image size. Three named volumes are mounted: `prod-pgdata` (Postgres), `prod-uploads` at `/app/uploads` (scoped post media served through authenticated download routes), and `prod-avatars` at `/app/public/avatars` (profile avatars). Without the media volumes, every container replacement loses uploaded media. For multi-replica deployments set `UPLOAD_PROVIDER=s3` so uploads stream to an S3-compatible bucket instead of the local filesystem.

### Demo-mode hardening

If you deploy a public demo with `DEMO_MODE=true`, the seed script creates `admin@example.com` / `demo@example.com` with the default password `Password123!!`. This is **trivially guessable**, set `SEED_PASSWORD` in `.env.production` before the first migrate/seed so the seeded accounts use a strong password unique to your deployment. The seed script logs a warning when this is unset.

## Health Checks

| Endpoint | Purpose |
|----------|---------|
| `GET /health` | Liveness: returns 200 if process is running |
| `GET /ready` | Readiness: returns 200 if database is reachable |

## Maintenance

### Token Cleanup

Expired sessions, password resets, email verifications, and magic links accumulate over time. Run periodically:

```bash
pnpm db:cleanup
```

Or schedule as a cron job:

```cron
0 3 * * * cd /app && pnpm db:cleanup
```

### Dependency Audit

Run a dependency vulnerability check:

```bash
pnpm audit:prod
```

Recommended cadence: weekly in active development and before every release.

### Database Migrations

After updating to a new version:

```bash
pnpm db:migrate
```

## Rate Limiting

Rate limiting uses a persistent `rate_limits` table, giving stable throttling across app processes that share one database.

For multi-region/serverless deployments where instances do not share a database, replace `src/lib/rate-limit.ts` with a distributed limiter backend (for example Redis/Upstash).

## CSP Mode

The template uses nonce-based CSP for scripts. The root layout reads request headers to propagate nonce values, which makes routes dynamic by design. This is the secure default for this template.

## OAuth Setup

1. Create credentials at [Google Cloud Console](https://console.cloud.google.com/apis/credentials) and/or [GitHub Developer Settings](https://github.com/settings/developers)
2. Set redirect URIs to `{NEXT_PUBLIC_APP_URL}/api/auth/oauth/google/callback` and `{NEXT_PUBLIC_APP_URL}/api/auth/oauth/github/callback`
3. Add client ID and secret to environment variables
