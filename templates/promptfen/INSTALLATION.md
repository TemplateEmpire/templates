# Installation

This template ships as source code. Set the env vars, install dependencies,
migrate the database, seed demo data, and run the dev server. The whole flow
takes under 10 minutes on a laptop with Docker.

## Prerequisites

- **Node.js 22.13+** (matches CI and the pinned pnpm runtime)
- **pnpm 10+**: run `corepack enable` and it uses the version this template pins (`pnpm@10.34.6`)
- **Docker Desktop** - used to start Postgres in the demo flow (optional if you have Postgres installed natively)
- **Git** - for cloning and version control

## Quick Start (Docker Compose, recommended)

The demo compose runs Postgres only (exposed on host port `5438`, container
port `5432`, database `promptfen_ai`). The Next.js app runs on the host via
`pnpm dev` so hot-reload and source edits work normally.

```bash
# 1. Copy environment
cp .env.example .env

# 2. Start Postgres in the background (pulls image on first run)
docker compose -f docker-compose.demo.yml up -d

# 3. Install JS deps
pnpm install

# 4. Apply migrations (the script waits for Postgres to become reachable)
pnpm db:migrate

# 5. Seed demo users and assistant demo data
pnpm db:seed

# 6. Run the dev server
pnpm dev

# 7. Open http://localhost:3000 in your browser
```

### Demo login

- **Regular user:** `demo@example.com` / `Password123!!`
- **Admin:** `admin@example.com` / `Password123!!`

> If `DEMO_MODE=true` and you deploy publicly, set `SEED_PASSWORD` in `.env` to override the default password - otherwise your admin account is trivially guessable.

## Quick Start (native Postgres)

If you already have Postgres running locally:

```bash
# 1. Create the database
createdb promptfen_ai

# 2. Copy env and point DATABASE_URL at your local instance
cp .env.example .env
# Edit .env if your native Postgres is not on the demo default:
# DATABASE_URL="postgresql://<user>:<pass>@localhost:<port>/promptfen_ai"
#
# The shipped default uses:
# POSTGRES_HOST=localhost
# POSTGRES_PORT=5438
# POSTGRES_DB=promptfen_ai

# 3. Install + migrate + seed + dev
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

## AI providers

You do not need an AI key to try the app. With both values empty, the assistant
gives a fixed sample reply that says it is one, so you can try saving, editing,
searching and exporting conversations:

```env
OPENAI_API_KEY=""
ANTHROPIC_API_KEY=""
```

Add one or both keys when you want real provider calls:

```env
OPENAI_API_KEY="sk-..."
ANTHROPIC_API_KEY="sk-ant-..."
```

Keys stay on the server. The browser calls this app's `/api/ai/*` routes and
never receives them. If a conversation uses a provider whose key is missing,
you get the sample reply. If the provider returns an error, the app says so and
keeps your message, so you can try again.

The models offered, and the prices used for the usage page, are listed in
`src/services/ai-providers.ts`. Check them against each provider's price list
when you update the template:

- OpenAI: https://developers.openai.com/api/docs/pricing
- Anthropic: https://platform.claude.com/docs/en/about-claude/pricing

## Environment Variables

The `.env.example` file documents every variable the app reads. For local
development the defaults work with `docker-compose.demo.yml`: Postgres is
available at `localhost:5438` and database `promptfen_ai`. For production, see
[DEPLOYMENT.md](DEPLOYMENT.md) for required variables and secret-generation
commands.

**Must set in production:**

- `DATABASE_URL` - Postgres connection string
- `JWT_SECRET` - min 32 chars, `openssl rand -base64 48`
- `OAUTH_STATE_SECRET` - min 32 chars, `openssl rand -hex 32` (required if OAuth enabled)
- `NEXT_PUBLIC_APP_URL` - your canonical public URL

**Optional AI/runtime variables:**

- `OPENAI_API_KEY` - enables OpenAI models in the assistant workspace
- `ANTHROPIC_API_KEY` - enables Anthropic models in the assistant workspace
- `AI_MONTHLY_TOKEN_LIMIT` - per-user monthly token cap; defaults to `100000`

## Verifying the install

After seeding, the following should all work:

- `http://localhost:3000` renders the landing page
- `http://localhost:3000/login` accepts `demo@example.com` / `Password123!!`
- `http://localhost:3000/dashboard` loads the Promptfen assistant workspace after login
- The workspace can start a conversation and show a sample reply without provider keys
- `http://localhost:3000/usage` shows AI request/token/cost tracking after you send a message
- `http://localhost:3000/health` returns `{ status: "healthy" }` (200)
- `http://localhost:3000/ready` returns `{ status: "ready", database: "connected" }` (200)
- `http://localhost:3000/api/docs` renders the API reference

## Pre-flight checks

Run these before you start changing things, so you know they pass:

```bash
pnpm typecheck        # TypeScript strict mode
pnpm lint             # ESLint (zero warnings)
pnpm build            # Production build
pnpm audit:prod       # Dependency vulnerability scan
```

## Common issues

### `pnpm install` fails on `better-sqlite3` or native bindings

Some deps compile native bindings. Install Python 3 and a C++ toolchain:

- macOS: `xcode-select --install`
- Ubuntu/Debian: `sudo apt install build-essential python3`
- Windows: install Visual Studio Build Tools with "Desktop development with C++"

### Migrations fail with `PostgreSQL is not reachable`

`docker compose up -d` starts the container, but Postgres may still be warming
up or the host port may not be reachable yet. The `pnpm db:migrate` and
`pnpm db:seed` scripts wait up to 60 seconds before failing. If they still fail,
inspect the container and port mapping:

```bash
docker compose -f docker-compose.demo.yml ps
docker compose -f docker-compose.demo.yml logs postgres
```

Confirm `.env` matches the exposed compose port (`POSTGRES_PORT=5438`) and that
no other local Postgres/container is already bound to that port.

### Migrations fail with `relation does not exist`

`pnpm db:migrate` is the correct first-run command. The template ships
with versioned migrations in `src/lib/db/migrations/`. If migrations fail,
the database connection is probably wrong (check `DATABASE_URL` or the
`POSTGRES_*` values in `.env` match the Postgres the compose/host is actually
running). `pnpm db:push` is an escape hatch for schema experimentation only and
skips version tracking.

### OpenAI or Anthropic looks unavailable

Check that the key is present in `.env`, restart `pnpm dev`, then open the
provider list in the assistant workspace. A provider without a key is shown as
not set up, and conversations using it get the sample reply.

### OAuth callback fails with `OAUTH_STATE_SECRET is required`

Uncomment the line in `.env.example` (it's uncommented in `.env.example` itself; if you still see this error, ensure you have it in your `.env` and restart the dev server).

### Port 3000 already in use

Set `PORT=3001` (or any free port) in `.env`, or stop the conflicting process: `lsof -ti:3000 | xargs kill`.

## Next steps

- [CUSTOMIZATION.md](CUSTOMIZATION.md) - theme, brand name, colours, fonts, demo content, legal pages
- [DEPLOYMENT.md](DEPLOYMENT.md) - production hosting, Docker, health checks, cron, OAuth setup, AI provider keys
- [LICENSE](LICENSE) - MIT licence
