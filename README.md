# Template Empire

Thirty production Next.js templates, now open source: twenty UI kits and ten
full-stack starters. Eleven of them were sold at templateempire.io until December 2026.
Everything here is free to use under the MIT licence.

## UI kits

Front-end kits: marketing site, dashboard, sign-in and legal pages, built as
static files. They run on sample data and have no backend.

| Template | What it is | Live demo |
|---|---|---|
| [Aria](templates/aria) | A dark-first marketing site and product dashboard for an AI writing or assistant product. | [Open](https://ui01.njs.demo.templateempire.io) |
| [Ember](templates/ember) | A marketing site and console for an email, automation and attribution product. | [Open](https://ui07.njs.demo.templateempire.io) |
| [Forge](templates/forge) | A marketing site, documentation shell and developer dashboard for an API platform. | [Open](https://ui02.njs.demo.templateempire.io) |
| [ShieldOps](templates/shieldops) | A marketing site and security operations dashboard for a cybersecurity product. | [Open](https://ui03.njs.demo.templateempire.io) |
| [PulseCare](templates/pulsecare) | A marketing site, clinic dashboard and patient portal for a healthcare product. | [Open](https://ui06.njs.demo.templateempire.io) |
| [Locale](templates/locale) | A marketing site and operator dashboard for short-stay hosts and property managers. | [Open](https://ui18.njs.demo.templateempire.io) |
| [Mise](templates/mise) | A marketing site and service dashboard for restaurants, bars and ghost kitchens. | [Open](https://ui19.njs.demo.templateempire.io) |
| [Rift](templates/rift) | A marketing site and tournament dashboard for esports organisers and players. | [Open](https://ui20.njs.demo.templateempire.io) |
| [TerraLedger](templates/terraledger) | A marketing site and carbon accounting dashboard for a climate or ESG product. | [Open](https://ui04.njs.demo.templateempire.io) |
| [SpendArc](templates/spendarc) | A marketing site and finance dashboard for a company card and spend control product. | [Open](https://ui05.njs.demo.templateempire.io) |
| [Orbit](templates/orbit) | A marketing site and project workspace with boards, timelines and sprints. | [Open](https://ui13.njs.demo.templateempire.io) |
| [Motif](templates/motif) | A portfolio site for a design studio or agency, with case studies. | [Open](https://ui15.njs.demo.templateempire.io) |
| [Ascend](templates/ascend) | A marketing site, admin dashboard and learner portal for an online learning or staff training product. | [Open](https://ui11.njs.demo.templateempire.io) |
| [Leasemoor](templates/leasemoor) | A marketing site, agent dashboard, tenant portal and public listings for a property or lettings product. | [Open](https://ui12.njs.demo.templateempire.io) |
| [Routewold](templates/routewold) | A marketing site, operations console, driver portal and customer tracking page for a fleet or delivery product. | [Open](https://ui14.njs.demo.templateempire.io) |
| [Casewold](templates/casewold) | A marketing site and practice management dashboard for law firms. | [Open](https://ui16.njs.demo.templateempire.io) |
| [Tendholt](templates/tendholt) | A marketing site and bookings dashboard for salons, therapists, trainers and other appointment-based businesses. | [Open](https://ui17.njs.demo.templateempire.io) |
| [Noir](templates/noir) | A storefront, lookbook and shop dashboard for a small fashion or accessories label. | [Open](https://ui08.njs.demo.templateempire.io) |
| [Cortex](templates/cortex) | A marketing site and operations dashboard for a product that runs and supervises AI agents. | [Open](https://ui09.njs.demo.templateempire.io) |
| [Crewholt](templates/crewholt) | A marketing site and people dashboard for an HR, onboarding or payroll product. | [Open](https://ui10.njs.demo.templateempire.io) |

## Full-stack templates

Complete applications with PostgreSQL, authentication and email.

| Template | What it is | Live demo |
|---|---|---|
| [Kiln](templates/kiln) | A full-stack SaaS starter with authentication, Stripe billing, analytics and a customer dashboard. | [Open](https://tl01.njs.demo.templateempire.io) |
| [Nexus](templates/nexus) | A full-stack, invite-only admin dashboard with roles, audit logging and data tools. | [Open](https://tl02.njs.demo.templateempire.io) |
| [Inkwell](templates/inkwell) | A full-stack blog with an editorial admin area, comments and content analytics. | [Open](https://tl03.njs.demo.templateempire.io) |
| [Velora](templates/velora) | A full-stack online shop with products, cart, guest checkout, stock, orders and discount codes. | [Open](https://tl04.njs.demo.templateempire.io) |
| [Slotfen](templates/slotfen) | A full-stack booking app with services, opening hours, a public booking page and reminders. | [Open](https://tl05.njs.demo.templateempire.io) |
| [Dealfen](templates/dealfen) | A full-stack CRM with a deal board, contacts, companies, activity and a weighted forecast. | [Open](https://tl09.njs.demo.templateempire.io) |
| [Boardwold](templates/boardwold) | A full-stack project tool with boards, tasks, comments, files and live updates. | [Open](https://tl06.njs.demo.templateempire.io) |
| [Commonfen](templates/commonfen) | A full-stack community app with posts, follows, replies, notifications and moderation. | [Open](https://tl07.njs.demo.templateempire.io) |
| [Promptfen](templates/promptfen) | A full-stack AI chat app with saved conversations, prompt templates and usage tracking. | [Open](https://tl08.njs.demo.templateempire.io) |
| [Stallwold](templates/stallwold) | A full-stack marketplace where many sellers list products and shoppers buy from them. | [Open](https://tl10.njs.demo.templateempire.io) |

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
