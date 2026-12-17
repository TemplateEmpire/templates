# Boardwold: Project management

A full-stack project tool with boards, tasks, comments, files and live updates.

**Live demo:** [tl06.njs.demo.templateempire.io](https://tl06.njs.demo.templateempire.io)

![Boardwold home page](preview.webp)

This is a full application: server-rendered pages, API routes, a PostgreSQL schema with migrations, authentication and email.

## What is included

- Boards with columns, task limits, drag and drop, and board, list and table views
- Tasks with subtasks, checklists, labels, due dates, comments with @mentions and file attachments
- Board members with roles, board templates, an archive, and keyboard shortcuts
- Live updates when someone else changes a board, plus in-app and email notifications

### Pages (22)

| Area | Routes |
|---|---|
| Marketing | `/`, `/docs` |
| Dashboard | `/analytics`, `/audit-log`, `/dashboard`, `/notifications`, `/profile`, `/projects`, `/settings` |
| Auth | `/forgot-password`, `/login`, `/magic-link`, `/magic-link/verify`, `/register`, `/reset-password`, `/verify-email` |
| Legal | `/accessibility`, `/cookie-policy`, `/dmca`, `/do-not-sell`, `/privacy`, `/terms` |

## Stack

| Package | Version |
|---|---|
| Next.js | 16.5.1 |
| React | 19.3.0 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 4.3.5 |
| Motion | 12.43.0 |
| GSAP | 3.15.1 |
| Lenis | 1.3.31 |
| Recharts | 3.11.3 |
| Drizzle ORM | 0.45.4 |
| Zod | 4.6.7 |
| Vitest | 4.1.12 |
| Playwright | 1.66.0 |
| pnpm | 10.34.6 |

## Quick start

You need Node.js 22.13 or later in the 22 series, pnpm and PostgreSQL 15 or later (or Docker).

```bash
# Copy just this template into a new folder
pnpm dlx degit TemplateEmpire/templates/templates/boardwold my-boardwold
cd my-boardwold

corepack enable            # uses the pnpm version this template pins
cp .env.example .env
docker compose -f docker-compose.demo.yml up -d
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with a seeded account:

| Account | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Password123!!` |
| User | `demo@example.com` | `Password123!!` |

Set `SEED_PASSWORD` before you seed any database that other people can reach.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm build` | Production build |
| `pnpm start` | Run the production build |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |
| `pnpm test` | Unit and integration tests |
| `pnpm db:migrate` | Apply database migrations |

## Before you publish

The names, quotes, figures and companies in this template are invented samples. Replace them with your own.

- Fill in your company details in `src/lib/site-config.ts`. Fields that start with `REPLACE WITH` are shown on the legal pages until you do.
- Have the legal pages reviewed. They are a starting point, not legal advice.

## Documentation

- [INSTALLATION.md](INSTALLATION.md): Local setup and troubleshooting
- [DEPLOYMENT.md](DEPLOYMENT.md): Production deployment
- [CUSTOMIZATION.md](CUSTOMIZATION.md): Branding, colours, fonts and content
- [DESIGN_TOKENS.md](DESIGN_TOKENS.md): How the colour tokens work
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md): Where things live
- [ACCESSIBILITY.md](ACCESSIBILITY.md): What is built in, and what to check
- [COMPLIANCE.md](COMPLIANCE.md): Legal and privacy scaffold for the UK, EU and US
- [FAQ.md](FAQ.md): Common questions

## Licence

[MIT](LICENSE). Third-party packages and fonts keep their own licences.
