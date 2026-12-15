# Template Empire

Eleven production Next.js templates, now open source: eight UI kits and three
full-stack starters. They were sold at templateempire.io until December 2026.
Everything here is free to use under the MIT licence.

## UI kits

Front-end kits: marketing site, dashboard, sign-in and legal pages, built as
static files. They run on sample data and have no backend.

| Template | What it is | Live demo |
|---|---|---|
| [Aria](templates/aria) | A dark-first marketing site and product dashboard for an AI writing or assistant product. | [Open](https://ui01.njs.demo.templateempire.io) |
| [Ember](templates/ember) | A marketing site and console for an email, automation and attribution product. | Run it locally |
| [Forge](templates/forge) | A marketing site, documentation shell and developer dashboard for an API platform. | Run it locally |
| [ShieldOps](templates/shieldops) | A marketing site and security operations dashboard for a cybersecurity product. | [Open](https://ui03.njs.demo.templateempire.io) |
| [PulseCare](templates/pulsecare) | A marketing site, clinic dashboard and patient portal for a healthcare product. | Run it locally |
| [Locale](templates/locale) | A marketing site and operator dashboard for short-stay hosts and property managers. | Run it locally |
| [Mise](templates/mise) | A marketing site and service dashboard for restaurants, bars and ghost kitchens. | Run it locally |
| [Rift](templates/rift) | A marketing site and tournament dashboard for esports organisers and players. | Run it locally |

## Full-stack templates

Complete applications with PostgreSQL, authentication and email.

| Template | What it is | Live demo |
|---|---|---|
| [Kiln](templates/kiln) | A full-stack SaaS starter with authentication, Stripe billing, analytics and a customer dashboard. | [Open](https://tl01.njs.demo.templateempire.io) |
| [Nexus](templates/nexus) | A full-stack, invite-only admin dashboard with roles, audit logging and data tools. | [Open](https://tl02.njs.demo.templateempire.io) |
| [Inkwell](templates/inkwell) | A full-stack blog with an editorial admin area, comments and content analytics. | Run it locally |

## Use one

Each folder in `templates/` is a separate project with its own lockfile. Copy the
one you want:

```bash
pnpm dlx degit TemplateEmpire/templates/templates/aria my-app
cd my-app
corepack enable
pnpm install
pnpm dev
```

You need Node.js 22.13 or later. The full-stack templates also need PostgreSQL. Each README has
the exact steps.

## Common stack

- Next.js 16 (App Router), React 19, TypeScript in strict mode
- Tailwind CSS v4 with OKLCH colour tokens, light and dark modes
- pnpm

## Before you publish

All names, quotes, companies and figures in the templates are invented samples.
Replace them, fill in your own company details, and have the legal pages reviewed.
They are a starting point, not legal advice.

## Support

The templates are provided as they are. There is no support service, but issues and
pull requests are welcome.

## Licence

[MIT](LICENSE), Copyright (c) 2026 Halbon Labs Ltd. Bundled fonts and some packages
have their own terms: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
