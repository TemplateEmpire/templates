# Stallwold: Marketplace

A full-stack marketplace where many sellers list products and shoppers buy from them.

**Live demo:** [tl10.njs.demo.templateempire.io](https://tl10.njs.demo.templateempire.io)

![Stallwold home page](preview.webp)

This is a full application: server-rendered pages, API routes, a PostgreSQL schema with migrations, authentication and email.

## What is included

- Marketplace page with categories, search, sorting, featured sellers and reviews
- Seller dashboard for products, stock, CSV import, orders, reviews and payouts
- Payments through Stripe Connect, with the marketplace taking a commission on each sale
- Admin pages for sellers, commission rates, categories and review checks

### Pages (29)

| Area | Routes |
|---|---|
| Marketing | `/`, `/docs` |
| Marketplace | `/marketplace` |
| Dashboard | `/analytics`, `/audit-log`, `/categories`, `/dashboard`, `/moderation`, `/notifications`, `/orders`, `/payouts`, `/products`, `/profile`, `/reports`, `/sellers`, `/settings` |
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
pnpm dlx degit TemplateEmpire/templates/templates/stallwold my-stallwold
cd my-stallwold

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

## Payments

Checkout and seller payouts use [Stripe Connect](https://docs.stripe.com/connect). Without Stripe keys you can still browse, fill a cart and place test orders. Set `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY` and `STRIPE_WEBHOOK_SECRET` in `.env` to take real payments, and see [DEPLOYMENT.md](DEPLOYMENT.md) for the webhook.

Checkout records the order, creates the payment in Stripe and shows Stripe's card form in the cart. Card details go straight to Stripe. [CUSTOMIZATION.md](CUSTOMIZATION.md) explains how it fits together.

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
