# Routewold: Fleet and delivery UI kit

A marketing site, operations console, driver portal and customer tracking page for a fleet or delivery product.

**Live demo:** [ui14.njs.demo.templateempire.io](https://ui14.njs.demo.templateempire.io)

![Routewold home page](preview.webp)

This is a front-end kit. It builds to static files and has no backend: forms, sign-in and dashboards run on sample data until you connect your own services.

## What is included

- Operations console with fleet map, dispatch board, route planner and optimiser, shipments, geofences, warehouse, fuel, maintenance and compliance
- Driver portal with routes, vehicle checks, hours of service, inspections and proof of delivery with signature
- Customer tracking pages with a branding editor for the tracking page
- Maps are drawn in SVG, so there is no map provider or API key to set up

### Pages (50)

| Area | Routes |
|---|---|
| Marketing | `/`, `/about`, `/blog`, `/blog/[slug]`, `/contact`, `/docs`, `/enterprise`, `/features`, `/pricing`, `/solutions/delivery`, `/solutions/field-service`, `/solutions/trucking`, `/track/[trackingId]` |
| Dashboard | `/app`, `/app/alerts`, `/app/billing`, `/app/compliance`, `/app/deliveries`, `/app/dispatch`, `/app/drivers`, `/app/drivers/[driverId]`, `/app/empty`, `/app/fleet-map`, `/app/fuel`, `/app/geofences`, `/app/maintenance`, `/app/reports`, `/app/route-optimizer`, `/app/routes`, `/app/settings`, `/app/settings/customer-tracking`, `/app/shipments`, `/app/shipments/[trackingId]`, `/app/vehicles`, `/app/warehouse` |
| Driver portal | `/driver-portal/hours-of-service`, `/driver-portal/inspections`, `/driver-portal/my-routes`, `/driver-portal/pod/[shipmentId]`, `/driver-portal/vehicle-check` |
| Auth | `/forgot-password`, `/login`, `/register` |
| Legal | `/accessibility`, `/cookie-policy`, `/dmca`, `/do-not-sell`, `/privacy`, `/security`, `/terms` |

## Stack

| Package | Version |
|---|---|
| Next.js | 16.5.1 |
| React | 19.3.0 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 4.3.3 |
| Motion | 12.42.0 |
| GSAP | 3.15.0 |
| Lenis | 1.3.25 |
| pnpm | 10.34.6 |

## Quick start

You need Node.js 22 or later and pnpm.

```bash
# Copy just this template into a new folder
pnpm dlx degit TemplateEmpire/templates/templates/routewold my-routewold
cd my-routewold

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

- Fill in your company details in `src/lib/site.ts`. Fields that start with `REPLACE WITH` are shown on the legal pages until you do.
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
