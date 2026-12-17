# Ember: Marketing platform UI kit

A marketing site and console for an email, automation and attribution product.

**Live demo:** [ui07.njs.demo.templateempire.io](https://ui07.njs.demo.templateempire.io)

![Ember home page](preview.webp)

This is a front-end kit. It builds to static files and has no backend: forms, sign-in and dashboards run on sample data until you connect your own services.

## What is included

- Hero with an original WebGL orb that follows the brand colour and theme
- A campaign showcase that walks from audience to attributed revenue
- A fifteen-screen marketing dashboard: campaigns, audiences, automations, A/B tests, email builder, deliverability, SEO, social, reports and more
- One hue variable re-colours the whole kit

### Pages (39)

| Area | Routes |
|---|---|
| Marketing | `/`, `/about`, `/blog`, `/blog/[slug]`, `/careers`, `/case-studies`, `/changelog`, `/contact`, `/docs`, `/enterprise`, `/features`, `/pricing`, `/solutions`, `/status` |
| Dashboard | `/dashboard`, `/dashboard/ab-testing`, `/dashboard/analytics`, `/dashboard/audiences`, `/dashboard/automations`, `/dashboard/campaigns`, `/dashboard/content-calendar`, `/dashboard/deliverability`, `/dashboard/email-builder`, `/dashboard/empty`, `/dashboard/integrations`, `/dashboard/reports`, `/dashboard/seo`, `/dashboard/settings`, `/dashboard/social-media` |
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
| Recharts | 3.10.1 |
| pnpm | 10.34.6 |

## Quick start

You need Node.js 22 or later and pnpm.

```bash
# Copy just this template into a new folder
pnpm dlx degit TemplateEmpire/templates/templates/ember my-ember
cd my-ember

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
