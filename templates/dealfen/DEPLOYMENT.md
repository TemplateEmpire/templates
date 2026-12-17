# Deployment Guide - Dealfen CRM

## Prerequisites

- Node.js 20+ (22+ recommended)
- pnpm 10+
- PostgreSQL 15+ (Neon, Supabase, RDS, Railway, or self-hosted)
- SMTP server for transactional email (optional; dev logs to console)

## Environment

Copy `.env.example` to `.env` and set at minimum:

```env
DATABASE_URL=postgresql://<USER>:<PASSWORD>@<HOST>:5432/<DBNAME>
JWT_SECRET=<random 32+ char string>
OAUTH_STATE_SECRET=<separate random 32+ char string>
NEXT_PUBLIC_APP_URL=https://your-domain.com
```


## Build & Run

```bash
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm build
pnpm start
```

The server listens on `PORT` (default 3000).

## Docker

### Demo (PostgreSQL only)

```bash
docker compose -f docker-compose.demo.yml up -d
```

The demo database is `dealfen_crm` and is exposed on host port `5439`.

### Production

Create `.env.production` with the production variables:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<random database password>
POSTGRES_DB=dealfen_crm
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

The production Dockerfile uses a multi-stage `node:22-alpine` build and Next.js
standalone output.

## Health Checks

| Endpoint | Purpose |
|----------|---------|
| `GET /health` | Liveness - returns 200 if process is running |
| `GET /ready` | Readiness - returns 200 if database is reachable |

## Maintenance

### Token Cleanup

Expired sessions, password resets, email verifications, magic links, old audit
rows, and completed soft-deletions should be cleaned periodically:

```bash
pnpm db:cleanup
```

Cron example:

```cron
0 3 * * * cd /app && pnpm db:cleanup
```

### Dependency Audit

```bash
pnpm audit --prod --audit-level=high
```

Recommended cadence: weekly in active development and before every release.

### Database Migrations

After updating to a new version:

```bash
pnpm db:migrate
```

## Rate Limiting

Rate limiting uses the persistent `rate_limits` table, giving stable throttling
across app processes that share one database.

For multi-region/serverless deployments where instances do not share a database,
replace `src/lib/rate-limit.ts` with a distributed limiter backend such as Redis
or Upstash.

## CSP Mode

The template uses nonce-based CSP for scripts. The root layout reads request
headers to propagate nonce values, which makes routes dynamic by design. This is
the secure default for this template.

## OAuth Setup

1. Create credentials at Google Cloud Console and/or GitHub Developer Settings.
2. Set redirect URIs to `{NEXT_PUBLIC_APP_URL}/api/auth/oauth/google/callback`
   and `{NEXT_PUBLIC_APP_URL}/api/auth/oauth/github/callback`.
3. Add client ID and secret to environment variables.
