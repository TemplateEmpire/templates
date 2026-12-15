# ShieldOps: Cybersecurity UI kit

A marketing site and security operations dashboard for a cybersecurity product.

**Live demo:** [ui03.njs.demo.templateempire.io](https://ui03.njs.demo.templateempire.io)

![ShieldOps home page](preview.webp)

This is a front-end kit. It builds to static files and has no backend: forms, sign-in and dashboards run on sample data until you connect your own services.

## What is included

- Twelve dashboard screens: threat feed, SIEM, playbooks, endpoints, triage board, vulnerabilities, compliance, access and audit logs
- Five product pages (SIEM, EDR, SOAR, threat intelligence, compliance) and seven full blog articles
- Light-first enterprise design with a threat severity palette controlled from one block of tokens
- Accessibility-minded contrast, keyboard navigation and reduced motion

### Pages (37)

| Area | Routes |
|---|---|
| Marketing | `/`, `/about`, `/blog`, `/blog/[slug]`, `/careers`, `/contact`, `/docs`, `/pricing`, `/product/compliance`, `/product/edr`, `/product/siem`, `/product/soar`, `/product/threat-intel` |
| Dashboard | `/dashboard`, `/dashboard/access`, `/dashboard/audit-logs`, `/dashboard/compliance`, `/dashboard/empty`, `/dashboard/endpoints`, `/dashboard/playbooks`, `/dashboard/settings`, `/dashboard/siem`, `/dashboard/threat-feed`, `/dashboard/triage`, `/dashboard/vulnerabilities` |
| Auth | `/forgot-password`, `/login`, `/register`, `/two-factor` |
| Legal | `/accessibility`, `/cookie-policy`, `/dmca`, `/do-not-sell`, `/gdpr`, `/privacy`, `/security`, `/terms` |

## Stack

| Package | Version |
|---|---|
| Next.js | 16.5.1 |
| React | 19.3.0 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 4.3.5 |
| Motion | 12.43.0 |
| GSAP | 3.15.1 |
| Lenis | 1.3.30 |
| Recharts | 3.11.3 |
| pnpm | 10.31.0 |

## Quick start

You need Node.js 22 or later and pnpm.

```bash
# Copy just this template into a new folder
pnpm dlx degit TemplateEmpire/templates/templates/shieldops my-shieldops
cd my-shieldops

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
