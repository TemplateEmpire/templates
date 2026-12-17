# PulseCare: Telehealth UI kit

A marketing site, clinic dashboard and patient portal for a healthcare product.

**Live demo:** [ui06.njs.demo.templateempire.io](https://ui06.njs.demo.templateempire.io)

![PulseCare home page](preview.webp)

This is a front-end kit. It builds to static files and has no backend: forms, sign-in and dashboards run on sample data until you connect your own services.

## What is included

- Clinic dashboard: scheduling, patient timeline, health metrics, messaging, billing and a PHI masking demo
- Patient portal: appointments, results, medications, intake forms, connected devices and telehealth
- Feature and solution pages for clinics, hospitals, enterprise and telehealth
- Light mode by default for readability, with a dark mode for night shifts

### Pages (48)

| Area | Routes |
|---|---|
| Marketing | `/`, `/about`, `/blog`, `/blog/[slug]`, `/careers`, `/contact`, `/docs`, `/features/health-metrics`, `/features/patient-portal`, `/features/phi-security`, `/features/scheduling`, `/pricing`, `/solutions/clinics`, `/solutions/enterprise`, `/solutions/hospitals`, `/solutions/telehealth` |
| Dashboard | `/dashboard`, `/dashboard/billing`, `/dashboard/empty`, `/dashboard/health-metrics`, `/dashboard/messaging`, `/dashboard/patient-timeline`, `/dashboard/phi-masking`, `/dashboard/provider-profile`, `/dashboard/scheduling`, `/dashboard/settings` |
| Patient portal | `/portal`, `/portal/appointments`, `/portal/connected-devices`, `/portal/health-timeline`, `/portal/intake-forms`, `/portal/medications`, `/portal/messages`, `/portal/results`, `/portal/settings`, `/portal/telehealth` |
| Auth | `/forgot-password`, `/login`, `/portal/login`, `/register` |
| Legal | `/accessibility`, `/cookie-policy`, `/dmca`, `/do-not-sell`, `/hipaa`, `/privacy`, `/security`, `/terms` |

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
pnpm dlx degit TemplateEmpire/templates/templates/pulsecare my-pulsecare
cd my-pulsecare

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
