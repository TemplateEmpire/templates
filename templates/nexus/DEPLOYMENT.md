# Deployment Guide - Nexus Admin Dashboard

## Prerequisites

- Node.js 22.13+
- pnpm 10+
- PostgreSQL 15+ or managed Postgres
- SMTP server for invitations and password resets

## Environment

Copy `.env.example` to `.env` and set:

```env
DATABASE_URL=postgresql://<USER>:<PASSWORD>@<HOST>:5432/<DBNAME>
JWT_SECRET=<random 32+ char string>
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

Recommended production values:

```env
WEBHOOK_ENCRYPTION_KEY=<random 64 hex chars>
SMTP_HOST=<smtp host>
SMTP_PORT=587
SMTP_USER=<smtp user>
SMTP_PASS=<smtp password>
SMTP_FROM=noreply@your-domain.com
```

## Build And Run

```bash
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm build
pnpm start
```

The server listens on `PORT` (default `3000`).

## Docker

### Demo

```bash
docker compose -f docker-compose.demo.yml up
```

The demo compose file exposes Postgres on host port `55432`; `.env.example`
already matches that value for zero-edit local setup.

### Production

Create `.env.production` with the production variables:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<random database password>
POSTGRES_DB=nexus_admin
JWT_SECRET=<random 32+ char string>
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

The production Dockerfile uses a multi-stage build with `node:22-alpine` and
Next.js standalone output.

## Health Checks

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | Liveness |
| `GET /ready` | Database readiness |

## Maintenance

### Cleanup

Expired sessions, password reset tokens, invitation tokens, audit retention, and
soft-deleted accounts are handled by the cleanup task:

```bash
pnpm db:cleanup
```

Schedule it daily in production:

```cron
0 3 * * * cd /app && pnpm db:cleanup
```

### Dependency Audit

```bash
pnpm audit:prod
```

Run weekly and before release.

### Database Migrations

```bash
pnpm db:migrate
```

## Rate Limiting

Rate limiting uses the persistent `rate_limits` table, so limits are shared
across app processes connected to the same database. For multi-region
deployments, replace `src/lib/rate-limit.ts` with a distributed backend such as
Redis or Upstash.

## CSP Mode

The template uses nonce-based CSP for scripts. Routes are dynamic by design so
the layout can propagate nonce values safely.

## Authentication Surface

the full-stack templates is invite-only. Production deployments should create the first admin via
seed data or direct database provisioning, then use the `/users` admin surface
to invite additional users.
