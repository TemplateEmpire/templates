# Deployment Guide: SaaS Starter

## Prerequisites

- Node.js 22.13.x (the template engine range is `>=22.13.0 <23`)
- pnpm 10+ (the template pins `pnpm@10.34.1` via `packageManager`)
- PostgreSQL 15+ (local or managed, Neon, Supabase, RDS, etc.)
- SMTP server for transactional email (optional locally; required in production)

## Environment

Copy `.env.example` to `.env` and set at minimum:

```env
DATABASE_URL=postgresql://<USER>:<PASSWORD>@<HOST>:5432/<DBNAME>
JWT_SECRET=<random 32+ char string>
OAUTH_STATE_SECRET=<separate random 32+ char string>
WEBHOOK_ENCRYPTION_KEY=<random 64 hex chars>
NEXT_PUBLIC_APP_URL=https://your-domain.com
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=<smtp user>
SMTP_PASS=<smtp password>
SMTP_FROM=noreply@your-domain.com
```

See the full variable reference in [README.md](README.md#environment-variables).

## Build & Run

```bash
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm build
pnpm start
```

`pnpm start` runs the normal Next.js production server for source-checkout
deployments. The server listens on `PORT` (default 3000). Docker runs the
standalone output directly via `server.js`; if you need to run that output
outside Docker, use `pnpm start:standalone` after copying `public` and
`.next/static` next to `.next/standalone/server.js`.

## Docker

### Demo database (PostgreSQL only)

```bash
docker compose -f docker-compose.demo.yml up
```

Then run migrations and seed data from the host app:

```bash
pnpm db:migrate
pnpm db:seed
pnpm dev
```

### Production (PostgreSQL, persistent volume)

Create `.env.production` with the production variables:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<random database password>
POSTGRES_DB=saas_starter
JWT_SECRET=<random 32+ char string>
OAUTH_STATE_SECRET=<separate random 32+ char string>
WEBHOOK_ENCRYPTION_KEY=<random 64 hex chars>
NEXT_PUBLIC_APP_URL=https://your-domain.com
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=<smtp user>
SMTP_PASS=<smtp password>
SMTP_FROM=noreply@your-domain.com
CORS_ORIGINS=https://your-domain.com
```

The compose fallback builds DATABASE_URL from the Postgres variables above. Use a URL-safe or percent-encoded POSTGRES_PASSWORD, or set DATABASE_URL explicitly if your generated password contains URI delimiters such as /, @, #, or ?. Keep POSTGRES_USER=postgres unless you also set DATABASE_URL explicitly.

Do not leave NEXT_PUBLIC_APP_URL as http://localhost:3000 in production. OAuth callbacks, transactional email links, and metadata use this value.

Set `WEBHOOK_ENCRYPTION_KEY` before creating user webhooks or seeding production demo data, then keep it stable; rotating it requires re-encrypting stored webhook secrets. Existing deployments that relied on the legacy JWT-derived key should set `WEBHOOK_ENCRYPTION_KEY` to the current `JWT_SECRET` before upgrading, then rotate `JWT_SECRET` separately only after confirming stored webhook secrets still decrypt.

Then launch compose with that file:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

The production Dockerfile uses a multi-stage build with `node:22-alpine` and Next.js standalone output for minimal image size.

## Health Checks

| Endpoint      | Purpose                                          |
| ------------- | ------------------------------------------------ |
| `GET /health` | Liveness: returns 200 if process is running     |
| `GET /ready`  | Readiness: returns 200 if database is reachable |

## Maintenance

### Token Cleanup

Expired sessions, password resets, email verifications, and magic links accumulate over time. Run periodically:

```bash
pnpm db:cleanup
```

Or schedule the standalone/container cleanup script as a cron job:

```cron
0 3 * * * cd /app && node scripts/cleanup.js
```

The production Docker image bundles `scripts/cleanup.js`. If you run cleanup
from a source checkout instead of the container image, use `pnpm db:cleanup`.
For Compose deployments, run the same image with the app environment and an
overridden command from your scheduler/host:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml run --rm app node scripts/cleanup.js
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

Migrations are forward-only by design. Before running migrations in production,
take a database backup or snapshot; rollback means restoring that backup and
redeploying the previous app version.

## Rate Limiting

Rate limiting uses a persistent `rate_limits` table, giving stable throttling across app processes that share one database.

Set `TRUST_PROXY_HEADERS=true` only when every request reaches Node through a
trusted edge or reverse proxy that overwrites inbound forwarding headers. Leave
it unset on directly exposed hosts; otherwise spoofed `x-forwarded-for` headers
can bypass per-client throttles.

For multi-region/serverless deployments where instances do not share a database, replace `src/lib/rate-limit.ts` with a distributed limiter backend (for example Redis/Upstash).

## Realtime Events

The built-in Server-Sent Events helper uses the in-process event bus in
`src/lib/events/bus.ts`. It is correct for local demos and single Node
processes. For multi-process, multi-region, or serverless deployments, replace
that bus with a shared transport such as Redis pub/sub, Supabase Realtime, or
another managed broadcast layer before relying on cross-instance event delivery.

## CSP Mode

The template uses nonce-based CSP for scripts. The root layout reads request headers to propagate nonce values, which makes routes dynamic by design. This is the secure default for this template.

## OAuth Setup

1. Create credentials at [Google Cloud Console](https://console.cloud.google.com/apis/credentials) and/or [GitHub Developer Settings](https://github.com/settings/developers)
2. Set redirect URIs to `{NEXT_PUBLIC_APP_URL}/api/auth/oauth/google/callback` and `{NEXT_PUBLIC_APP_URL}/api/auth/oauth/github/callback`
3. Add client ID and secret to environment variables

## Stripe Webhook Setup

For local webhook testing, run the Stripe CLI against the template's webhook
route:

```bash
stripe listen --forward-to http://localhost:3000/api/webhooks/stripe
```

Copy the printed `whsec_...` signing secret into `STRIPE_WEBHOOK_SECRET`, make
sure `STRIPE_SECRET_KEY` is set to the matching Stripe API key, and restart the
app.

For production, create a Stripe webhook endpoint at:

```text
{NEXT_PUBLIC_APP_URL}/api/webhooks/stripe
```

Subscribe it to these events, then copy the production endpoint signing secret
into `STRIPE_WEBHOOK_SECRET`:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `customer.subscription.trial_will_end`
- `charge.dispute.created`
- `invoice.paid`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

The default the full-stack templates plan catalogue does not create Stripe trial periods, so
`customer.subscription.trial_will_end` is intentionally treated as a logged
extension point. If you add trial periods to your Stripe prices or checkout
flow, wire that event to your email/notification pipeline before launch.

Keep `STRIPE_SECRET_KEY` set to the matching live or sandbox API key for that
deployment, and set the four plan Price IDs in `STRIPE_PRICE_ID_PRO_MONTHLY`,
`STRIPE_PRICE_ID_PRO_ANNUAL`, `STRIPE_PRICE_ID_BUSINESS_MONTHLY`, and
`STRIPE_PRICE_ID_BUSINESS_ANNUAL`.
