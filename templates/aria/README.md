# Aria: AI SaaS UI kit

A dark-first marketing site and product dashboard for an AI writing or assistant product.

**Live demo:** [ui01.njs.demo.templateempire.io](https://ui01.njs.demo.templateempire.io)

![Aria home page](preview.webp)

This is a front-end kit. It builds to static files and has no backend: forms, sign-in and dashboards run on sample data until you connect your own services.

## What is included

- Landing page with WebGL light-droplet hero, feature bento, product demo video, how-it-works, testimonials, pricing and FAQ
- Eleven dashboard screens: chat, agents, playground, prompt builder, model comparison, RAG manager, brand voice, usage, team, API keys and settings
- Warm amber OKLCH palette with light and dark modes, rebranded from four colour tokens
- Fonts are bundled, so builds need no network access

### Pages (34)

| Area | Routes |
|---|---|
| Marketing | `/`, `/about`, `/api-reference`, `/blog`, `/blog/[slug]`, `/careers`, `/changelog`, `/community`, `/contact`, `/docs`, `/integrations`, `/pricing`, `/status` |
| Dashboard | `/dashboard`, `/dashboard/agents`, `/dashboard/api-keys`, `/dashboard/brand-voice`, `/dashboard/model-comparison`, `/dashboard/playground`, `/dashboard/prompt-builder`, `/dashboard/rag-manager`, `/dashboard/settings`, `/dashboard/team`, `/dashboard/usage` |
| Auth | `/forgot-password`, `/login`, `/register` |
| Legal | `/accessibility`, `/cookie-policy`, `/dmca`, `/do-not-sell`, `/privacy`, `/security`, `/terms` |

## Stack

| Package | Version |
|---|---|
| Next.js | 16.5.1 |
| React | 19.3.0 |
| TypeScript | 6.0.3 |
| Tailwind CSS | 4.3.3 |
| Motion | 13.5.1 |
| Recharts | 3.10.1 |
| pnpm | 11.28.4 |

## Quick start

You need Node.js 22 or later and pnpm.

```bash
# Copy just this template into a new folder
pnpm dlx degit TemplateEmpire/templates/templates/aria my-aria
cd my-aria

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
