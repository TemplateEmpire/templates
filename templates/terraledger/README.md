# TerraLedger: Climate and ESG UI kit

A marketing site and carbon accounting dashboard for a climate or ESG product.

**Live demo:** [ui04.njs.demo.templateempire.io](https://ui04.njs.demo.templateempire.io)

![TerraLedger home page](preview.webp)

This is a front-end kit. It builds to static files and has no backend: forms, sign-in and dashboards run on sample data until you connect your own services.

## What is included

- Dashboard for emissions, energy flow, supply chain, offsets, reports, emission factors and data pipelines
- Scope 1, 2 and 3 calculator with live results
- A 3D globe built with Three.js and an original animated ridge-line background
- Full blog articles on CSRD, the GHG Protocol and Scope 3, plus legal pages

### Pages (39)

| Area | Routes |
|---|---|
| Marketing | `/`, `/about`, `/blog`, `/blog/[slug]`, `/careers`, `/changelog`, `/contact`, `/docs`, `/features/emissions-tracking`, `/features/offsets`, `/features/reporting`, `/features/supply-chain`, `/integrations`, `/pricing`, `/solutions/consultants`, `/solutions/enterprise`, `/solutions/mid-market`, `/status` |
| Dashboard | `/dashboard`, `/dashboard/calculator`, `/dashboard/data-pipeline`, `/dashboard/emission-factors`, `/dashboard/empty`, `/dashboard/energy-flow`, `/dashboard/offsets`, `/dashboard/reports`, `/dashboard/settings`, `/dashboard/supply-chain` |
| Auth | `/forgot-password`, `/login`, `/register` |
| Legal | `/accessibility`, `/cookie-policy`, `/dmca`, `/do-not-sell`, `/gdpr`, `/privacy`, `/security`, `/terms` |

## Stack

| Package | Version |
|---|---|
| Next.js | 16.5.1 |
| React | 19.3.0 |
| TypeScript | 6.0.3 |
| Tailwind CSS | 4.3.3 |
| Motion | 12.42.0 |
| GSAP | 3.15.0 |
| Lenis | 1.3.25 |
| Recharts | 3.9.0 |
| pnpm | 10.34.6 |

## Quick start

You need Node.js 22 or later and pnpm.

```bash
# Copy just this template into a new folder
pnpm dlx degit TemplateEmpire/templates/templates/terraledger my-terraledger
cd my-terraledger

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

- Fill in your company details in `src/config/site.ts`. Fields that start with `REPLACE WITH` are shown on the legal pages until you do.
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
