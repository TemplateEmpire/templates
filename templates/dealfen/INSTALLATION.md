# Installation

This template ships as source code. Extract the ZIP, copy the env file, install
dependencies, migrate the database, seed demo CRM data, and run the dev server.

## Prerequisites

- Node.js 22.13+ (matches CI and the pinned pnpm runtime)
- pnpm 10+
- Docker Desktop for the recommended local Postgres flow
- Git for version control

## Quick Start (Docker Compose)

The demo compose runs Postgres only on host port `5439`. The Next.js app runs on
the host via `pnpm dev` so hot reload and source edits work normally.

```bash
cp .env.example .env
docker compose -f docker-compose.demo.yml up -d
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open `http://localhost:3000`.

### Demo login

- Regular user: `demo@example.com` / `Password123!!`
- Admin: `admin@example.com` / `Password123!!`

If `DEMO_MODE=true` and you deploy publicly, set `SEED_PASSWORD` before seeding.

## Quick Start (native Postgres)

```bash
createdb dealfen_crm
cp .env.example .env
# Edit .env if needed:
# DATABASE_URL="postgresql://<user>:<pass>@localhost:5432/dealfen_crm"
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

If your local Postgres uses the default port, either set `POSTGRES_PORT=5432` or
set `DATABASE_URL` explicitly.

## Verifying the install

After seeding, these should work:

- `http://localhost:3000` renders the Dealfen landing page
- `http://localhost:3000/login` accepts `demo@example.com` / `Password123!!`
- `http://localhost:3000/dashboard` loads the deal pipeline
- `http://localhost:3000/contacts`, `/companies`, `/activity`, and `/reports` load after login
- `http://localhost:3000/health` returns `{ status: "healthy" }`
- `http://localhost:3000/ready` returns `{ status: "ready", database: "connected" }`
- `http://localhost:3000/api/docs` renders the API reference

## Pre-flight checks

Run these checks before you start customising:

```bash
pnpm typecheck        # TypeScript strict mode
pnpm lint             # ESLint (zero warnings)
pnpm build            # Production build
pnpm audit:prod       # Dependency vulnerability scan
```

## Common issues

### Port 5439 already in use

Change `POSTGRES_PORT` in `.env` and the host port in `docker-compose.demo.yml`,
or stop the process already using the port.

### Migrations fail with `PostgreSQL is not reachable`

`docker compose up -d` starts the container, but Postgres may still be warming
up or the host port may not be reachable yet. The `pnpm db:migrate` and
`pnpm db:seed` scripts wait up to 60 seconds before failing. If they still fail,
inspect the container and port mapping:

```bash
docker compose -f docker-compose.demo.yml ps
docker compose -f docker-compose.demo.yml logs postgres
```

Confirm `.env` matches the exposed compose port (`POSTGRES_PORT`) and that no
other local Postgres/container is already bound to that port.

### Migrations fail with `relation does not exist`

Run `pnpm db:migrate` before `pnpm db:seed`. If it still fails, check that
`DATABASE_URL` or the `POSTGRES_*` parts point at the same database the compose
service is running.

### OAuth callback fails with `OAUTH_STATE_SECRET is required`

Ensure `OAUTH_STATE_SECRET` is present in `.env` and restart the dev server.

## Next steps

- `CUSTOMIZATION.md` - theme, brand name, colours, fonts, demo content, legal pages
- `DEPLOYMENT.md` - production hosting, Docker, health checks, OAuth setup
- `COMPLIANCE.md` - what the template covers and what you need to do
- `LICENCE.md` - commercial licence terms
