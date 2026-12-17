# Forge: Developer platform UI kit

A marketing site, documentation shell and developer dashboard for an API platform.

**Live demo:** [ui02.njs.demo.templateempire.io](https://ui02.njs.demo.templateempire.io)

![Forge home page](preview.webp)

This is a front-end kit. It builds to static files and has no backend: forms, sign-in and dashboards run on sample data until you connect your own services.

## What is included

- Terminal-style hero, code showcase, SDK language tabs, pricing and changelog
- Twelve dashboard screens: analytics, API keys, webhooks, logs, CLI and SDK, playground, team, billing, audit log and settings
- A wired documentation shell with one complete Quickstart article, ready for MDX or a CMS
- Fonts are bundled, so builds need no network access

### Pages (32)

| Area | Routes |
|---|---|
| Marketing | `/`, `/about`, `/blog`, `/blog/[slug]`, `/careers`, `/changelog`, `/contact`, `/docs`, `/pricing`, `/status` |
| Dashboard | `/dashboard`, `/dashboard/analytics`, `/dashboard/api-keys`, `/dashboard/audit`, `/dashboard/billing`, `/dashboard/cli-sdk`, `/dashboard/empty`, `/dashboard/logs`, `/dashboard/playground`, `/dashboard/settings`, `/dashboard/team`, `/dashboard/webhooks` |
| Auth | `/forgot-password`, `/login`, `/register` |
| Legal | `/accessibility`, `/cookie-policy`, `/dmca`, `/do-not-sell`, `/privacy`, `/security`, `/terms` |

## Stack

| Package | Version |
|---|---|
| Next.js | 16.5.1 |
| React | 19.3.0 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 4.3.3 |
| Motion | 12.43.0 |
| GSAP | 3.15.0 |
| Lenis | 1.3.26 |
| pnpm | 10.34.6 |

## Quick start

You need Node.js 22 or later and pnpm.

```bash
# Copy just this template into a new folder
pnpm dlx degit TemplateEmpire/templates/templates/forge my-forge
cd my-forge

corepack enable            # uses the pnpm version this template pins
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables are required.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm build` | Static export to `out/` |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |

## Before you publish

The names, quotes, figures and companies in this template are invented samples. Replace them with your own.

- Fill in your company details in `src/lib/site-config.ts`. Fields that start with `REPLACE WITH` are shown on the legal pages until you do.
- Have the legal pages reviewed. They are a starting point, not legal advice.
- Work through [DEMO_CONTENT.md](DEMO_CONTENT.md), which lists every file with sample content.

## Documentation

- [INSTALLATION.md](INSTALLATION.md): Setup, hosting and troubleshooting
- [CUSTOMIZATION.md](CUSTOMIZATION.md): Branding, colours, fonts and content
- [DEMO_CONTENT.md](DEMO_CONTENT.md): Sample content to replace
- [DESIGN_TOKENS.md](DESIGN_TOKENS.md): How the colour tokens work
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md): Where things live
- [ACCESSIBILITY.md](ACCESSIBILITY.md): What is built in, and what to check
- [COMPLIANCE.md](COMPLIANCE.md): Legal and privacy scaffold for the UK, EU and US
- [FAQ.md](FAQ.md): Common questions

## Licence

[MIT](LICENSE). Third-party packages and fonts keep their own licences.
