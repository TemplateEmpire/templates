# Sample content: Leasemoor

> **Every item below ships as a placeholder or fictional fixture and must be replaced with your own content before publishing.**

The kit ships vendor-neutral: no third-party brand names appear in shared
templates. All listing, tenant, lead, payment, and market data are fictional
fixtures. When you wire real integrations, replace the generic placeholders
with your actual data source and the brand colours those vendors mandate.

## Site Configuration

The single source of truth for brand strings is `src/lib/site.ts`
(`src/lib/site-config.ts` is a thin re-export consumed by the compliance
scaffold). Replace the following:

| File | Content to Replace |
|------|--------------------|
| `src/lib/site.ts` → top level | `name`, `tagline`, `description`, `url`, `ogImage`, `twitter`, `founder` |
| `src/lib/site.ts` → `legal` | `company`, `year` (pinned year for the SSR-safe footer copyright) |
| `src/lib/site.ts` → `contact` | Every `contact.*` value: `email`, `sales`, `privacy`, `legal`, `security`, `phone` |
| `src/lib/site.ts` → `legalEntity` | Every `REPLACE WITH …` field, `companyName`, `companyNumber`, `placeOfRegistration`, `registeredAddress`, `jurisdiction`, `vatNumber` (when VAT-registered), `regulator` / `regulatorNumber` (when a regulated business) |
| `src/lib/site.ts` → `regions` | Switch off any region you do not serve (`uk`, `eu`, `us`) |
| `src/lib/site.ts` → `compliance` | Fill in `dmca.agentName` / `agentEmail` / `agentAddress` when accepting user-generated content; flip `ccpa.doNotSell` / `ccpa.sensitivePII` if you sell or share PII for cross-context behavioural ads (common when sharing inquiry / lead PII with partner brokers or ad networks); set `modernSlaveryStatementUrl` if turnover ≥ £36M |
| `src/lib/site.ts` → `cookieConsent` | Flip `enabled: true` once you wire actual analytics; bump `version` on every policy change |
| `src/lib/site.ts` → `NAV_LINKS` / `DASHBOARD_NAV_LINKS` / `FOOTER_LINKS` | Navigation labels and hrefs |
| `src/lib/tokens.ts` → `BRAND` | sRGB hex literals for static-export surfaces that cannot read CSS custom properties (`opengraph-image.tsx`, `global-error.tsx`). Regenerate via [oklch.com](https://oklch.com) after a re-hue. See CUSTOMIZATION.md |

## Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` + `src/components/sections/*` | Hero headline / sub / CTAs, property carousel, stats, features, pricing teaser, social proof, CTA banner |
| About | `src/app/about/page.tsx` | Company story, values, team members, timeline |
| Features | `src/app/features/page.tsx` | Feature names, descriptions, badge labels |
| Solutions | `src/app/solutions/page.tsx` | Solution categories by operator type |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, feature comparison |
| Blog | `src/app/blog/page.tsx` | Listing headline, post metadata |
| Docs | `src/app/docs/page.tsx` | Documentation landing copy and links |

## Public Property Browse

| Page | File | Demo Content |
|------|------|-------------|
| Listings | `src/app/properties/page.tsx` | Property grid: fictional listings from `src/lib/mock-data.ts` |
| Property detail | `src/app/properties/detail/page.tsx` | Single-property profile, media, price, agent contact |
| Search | `src/app/properties/search/page.tsx` | Search filters and result fixtures |

## Auth Pages

| Page | File | Demo Content |
|------|------|-------------|
| Login | `src/app/login/page.tsx` | Trust signals, demo login button, form submission handler |
| Register | `src/app/register/page.tsx` | Plan features, step labels, form submission handler |
| Forgot Password | `src/app/forgot-password/page.tsx` | Security tips, email domain, form handler |

## Management Dashboard

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/dashboard/page.tsx` | KPI stats, activity feed, pipeline metrics |
| Portfolio | `src/app/dashboard/portfolio/page.tsx` | Property / door portfolio cards |
| Tenants | `src/app/dashboard/tenants/page.tsx` | Tenant directory, sample residents |
| Leases | `src/app/dashboard/leases/page.tsx` | Lease records, terms, renewal dates |
| Maintenance | `src/app/dashboard/maintenance/page.tsx` | Work orders, status pipeline |
| Payments | `src/app/dashboard/payments/page.tsx` | Rent ledger, payment history |
| Listings | `src/app/dashboard/listings/page.tsx` | Listing management entries |
| Leads | `src/app/dashboard/leads/page.tsx` | Lead pipeline, status board |
| Vacancies | `src/app/dashboard/vacancies/page.tsx` | Vacancy tracking |
| Documents | `src/app/dashboard/documents/page.tsx` | Document list, folder structure |
| Reports | `src/app/dashboard/reports/page.tsx` | Operational report charts |
| Analytics | `src/app/dashboard/analytics/page.tsx` | Performance charts and metrics |
| Schedule | `src/app/dashboard/schedule/page.tsx` | Showing / inspection calendar events |
| Property detail | `src/app/dashboard/property-detail/page.tsx` | Full property profile with media |
| Settings | `src/app/dashboard/settings/page.tsx` | Tab labels, account fields |
| Empty state | `src/app/dashboard/empty/page.tsx` | Empty-state template copy |

Dashboard fixtures (KPIs, property cards, leads, tenants, payments, market
data) come from `src/lib/mock-data.ts` and `src/lib/live-activity-data.ts`.
Replace with a real PropTech API before production use. Logged-in user name
and avatar initials in the dashboard shell / nav are demo identities; wire to
your real auth identity.

## Tenant Portal

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/tenant-portal/page.tsx` | Resident overview, balances, alerts |
| Lease | `src/app/tenant-portal/lease/page.tsx` | Lease terms, dates, documents |
| Payments | `src/app/tenant-portal/payments/page.tsx` | Rent payments, history, balance |
| Maintenance | `src/app/tenant-portal/maintenance/page.tsx` | Maintenance request form and history |
| Documents | `src/app/tenant-portal/documents/page.tsx` | Resident document list |
| Profile | `src/app/tenant-portal/profile/page.tsx` | Resident profile fields |

## Legal & Compliance Pages

The kit ships a structural scaffold only, fill in real values, choose which
regions apply to your audience, and **confirm wording with your own legal
counsel**. See `COMPLIANCE.md` for the full breakdown.

| Page | File | Demo Content |
|------|------|-------------|
| Privacy Policy | `src/app/privacy/page.tsx` | All sections; `LAST_UPDATED` date; references to `SITE_CONFIG.legalEntity.companyName` |
| Terms of Service | `src/app/terms/page.tsx` | All sections; `LAST_UPDATED` date; IP + Governing Law sections wire `SITE_CONFIG.legalEntity.companyName` + `jurisdiction` |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie categories, retention, third-party processors, `LAST_UPDATED` |
| Accessibility | `src/app/accessibility/page.tsx` | `LAST_REVIEWED` date, known-limitations list, accessibility-contact email |
| DMCA | `src/app/dmca/page.tsx` | Designated-agent contact (from `SITE_CONFIG.compliance.dmca`); footer link gated on `regions.us` + agent set |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | GPC documentation, manual opt-out flow; footer link gated on `regions.us && compliance.ccpa.doNotSell` |

## Shared Data Files

| File | Demo Content |
|------|-------------|
| `src/lib/mock-data.ts` | Mock property listings, agents, leads, market fixtures, all names, addresses, prices, and contact details are fictional |
| `src/lib/live-activity-data.ts` | Live-activity feed fixtures |
| `src/components/ui/property-art.tsx` | Drawn buildings and rooms used in place of photos. Swap for your own images |

## Cookie Consent + Analytics

| File | Behaviour |
|------|-----------|
| `src/components/ui/cookie-consent.tsx` | Consent banner; renders per `SITE_CONFIG.cookieConsent.enabled` and honours `navigator.globalPrivacyControl` |
| `src/lib/cookie-consent.ts` | Versioned localStorage consent helpers |
| `src/components/analytics/analytics-scripts.tsx` | Consent-gated GA loader; reads `process.env.NEXT_PUBLIC_GA_ID` |

## How to Find Demo Content

**The inventory tables above are the canonical, complete replacement
checklist.** Work through them page by page before publishing.

As a supplementary aid, a subset of files carries an explicit
`/* DEMO_CONTENT` marker at the top, primarily the shared data files
(`src/lib/mock-data.ts`, `src/lib/live-activity-data.ts`), the site config
(`src/lib/site.ts`), the compliance pages, and the consent / analytics
components. The search below finds only those files, so use it alongside the tables
above, not instead of them.

```bash
grep -rln "/\* DEMO_CONTENT" src/
```
