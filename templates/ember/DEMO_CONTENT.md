# Demo Content Inventory: Ember

> **Every item below ships as a placeholder and must be replaced with your own content before publishing.** This includes fabricated metrics, fictional testimonials and example customer names.

The kit ships vendor-neutral: no third-party brand names appear in shared
templates. When you wire real integrations, replace the generic placeholders
with the actual vendor names + the brand colours those vendors mandate.

## How to Find Demo Content

Most files with demo content carry a `DEMO_CONTENT` marker. It appears in
several comment forms, a top-of-file block (`/* DEMO_CONTENT … */`), a line
comment (`// DEMO_CONTENT`), or an inline JSX comment (`{/* … DEMO_CONTENT: … */}`),
so search for the bare token, not a single fixed form, from the project root:

```bash
grep -rln "DEMO_CONTENT" src/
```

The marker is a convenience, not a guarantee: a few pages hold hard-coded demo
data without one (for example `src/app/features/page.tsx`,
`src/app/dashboard/campaigns/page.tsx` and `src/app/blog/[slug]/page.tsx`).
Treat the inventory tables below as the authoritative checklist of what to
replace before publishing.

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/config/site.ts` | Product `name` + `tagline`, `description`, `url`, all `contact.*` emails, every `social.*` URL |
| `src/config/site.ts` → `legalEntity` | Every `REPLACE WITH …` field, `companyName`, `companyNumber`, `placeOfRegistration`, `registeredAddress`, `jurisdiction`, `vatNumber` (when set), `regulator` / `regulatorNumber` (when regulated) |
| `src/config/site.ts` → `regions` | Switch off any region you do not serve (`uk`, `eu`, `us`) |
| `src/config/site.ts` → `compliance` | Fill in `dmca.agentName/agentEmail/agentAddress` when adding UGC; flip `ccpa.doNotSell` / `ccpa.sensitivePII` if you sell or share PII for cross-context behavioural ads; set `modernSlaveryStatementUrl` if turnover ≥ £36M |
| `src/config/site.ts` → `cookieConsent` | Flip `enabled: true` once you wire actual analytics; bump `version` on every policy change |
| `src/lib/tokens.ts` → `BRAND` | The single source of truth for hex literals where CSS custom properties are unavailable (R3F hero fallback, `opengraph-image.tsx`, `global-error.tsx`) |

## Landing Page & Sections

| Area | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` | Page composition (assembles the sections below) |
| Hero | `src/components/sections/hero.tsx` | Headline, sub-copy, CTA labels, hero orb |
| Pricing teaser | `src/components/sections/pricing-teaser.tsx` | Plan names, prices, feature bullets |
| Testimonials | `src/components/sections/testimonials.tsx` | Fictional customer quotes, names, avatars, company logos |
| Other sections | `src/components/sections/` | Trust bar, feature grids, stats, CTA, fabricated metrics and logos |

## Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| About | `src/app/about/page.tsx` | Company values, team members, timeline, mission statement |
| Features | `src/app/features/page.tsx` | Feature names, descriptions, badge labels |
| Solutions | `src/app/solutions/page.tsx` | Use-case copy, persona descriptions |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, feature comparison |
| Enterprise | `src/app/enterprise/page.tsx` | Enterprise copy, sample logos, contact CTA |
| Docs | `src/app/docs/page.tsx` | Documentation hub copy, sample articles |
| Security | `src/app/security/page.tsx` | Security practices, certifications, disclosure email |
| Case studies | `src/app/case-studies/page.tsx` | Fictional customer stories, fabricated outcome metrics |
| Careers | `src/app/careers/page.tsx` | Open roles, perks, culture copy |
| Contact | `src/app/contact/page.tsx` | Contact methods, office details, form handler |
| Status | `src/app/status/page.tsx` | Sample component statuses, incident history |
| Changelog | `src/app/changelog/page.tsx` | Sample release entries |

## Auth Pages

| Page | File | Demo Content |
|------|------|-------------|
| Login | `src/app/login/page.tsx` | Trust signals, demo login button, form handler, any SSO buttons |
| Register | `src/app/register/page.tsx` | Plan features, step labels, form handler |
| Forgot Password | `src/app/forgot-password/page.tsx` | Security tips, email domain, form handler |

## Blog

| File | Demo Content |
|------|-------------|
| `src/app/blog/page.tsx` | Blog listing headline and description |
| `src/app/blog/[slug]/page.tsx` | All blog post body content (dynamic template) |
| Blog data | Post metadata (titles, excerpts, categories, dates, authors) |

## Dashboard

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/dashboard/page.tsx` | KPI stats, activity feed, recent campaigns |
| Campaigns | `src/app/dashboard/campaigns/page.tsx` | Campaign list, status, sample names |
| Analytics | `src/app/dashboard/analytics/page.tsx` | Charts, attribution data, sample metrics |
| Audiences | `src/app/dashboard/audiences/page.tsx` | Segment definitions, audience sizes |
| Automations | `src/app/dashboard/automations/page.tsx` | Automation flows, trigger/step labels |
| A/B Testing | `src/app/dashboard/ab-testing/page.tsx` | Test variants, sample results |
| Content Calendar | `src/app/dashboard/content-calendar/page.tsx` | Scheduled posts, calendar events |
| Deliverability | `src/app/dashboard/deliverability/page.tsx` | Inbox-placement, reputation, sample domains |
| Email Builder | `src/app/dashboard/email-builder/page.tsx` | Template blocks, sample email content |
| Integrations | `src/app/dashboard/integrations/page.tsx` | Generic integration placeholders: replace with your real connectors |
| Reports | `src/app/dashboard/reports/page.tsx` | Revenue, engagement and channel charts |
| SEO | `src/app/dashboard/seo/page.tsx` | Keyword data, ranking samples |
| Social Media | `src/app/dashboard/social-media/page.tsx` | Post schedules, channel stats |
| Settings | `src/app/dashboard/settings/page.tsx` | Tab labels, profile email/name defaults |
| Empty state | `src/app/dashboard/empty/page.tsx` | Empty-state copy pattern |

## Legal & Compliance Pages

The kit ships a structural scaffold only, fill in real values, choose
which regions apply to your audience, and **confirm wording with your own
legal counsel**. See `COMPLIANCE.md` for the full breakdown.

| Page | File | Demo Content |
|------|------|-------------|
| Privacy Policy | `src/app/privacy/page.tsx` | All sections; `LAST_UPDATED` date; references to `SITE_CONFIG.legalEntity.companyName` |
| Terms of Service | `src/app/terms/page.tsx` | All sections; `LAST_UPDATED` date; IP + Governing Law wire `companyName` + `jurisdiction` |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie categories, retention, third-party processors, `LAST_UPDATED` |
| Accessibility | `src/app/accessibility/page.tsx` | `LAST_REVIEWED` date, known-limitations list, accessibility-contact email |
| DMCA | `src/app/dmca/page.tsx` | Designated-agent contact (from `SITE_CONFIG.compliance.dmca`); footer link gated on `regions.us` + agent set |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | GPC documentation, manual flow; footer link gated on `regions.us && compliance.ccpa.doNotSell` |

## Cookie Consent + Analytics

| File | Behaviour |
|------|-----------|
| `src/components/ui/cookie-consent.tsx` | Consent banner; `Reject all` at parity with `Accept all`, per-category toggles, GPC honoured |
| `src/components/analytics/analytics-scripts.tsx` | Consent-gated GA loader; reads `process.env.NEXT_PUBLIC_GA_ID` |
