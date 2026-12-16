# Sample content: Casewold

> **Every item below ships as a placeholder and must be replaced with your own content before publishing.**

The kit ships vendor-neutral: no third-party brand names appear in shared
templates. When you wire real integrations, replace the generic placeholders
with the actual vendor names + the brand colours those vendors mandate.

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/lib/site-config.ts` | Product `name` + `tagline`, `url`, all `metadata`, every `contact.*` email, every `social.*` URL |
| `src/lib/site-config.ts` → `legalEntity` | Every `REPLACE WITH …` field, companyName, companyNumber, placeOfRegistration, registeredAddress, jurisdiction, vatNumber (when set), regulator (when regulated profession) |
| `src/lib/site-config.ts` → `regions` | Switch off any region you do not serve (`uk`, `eu`, `us`) |
| `src/lib/site-config.ts` → `compliance` | Fill in `dmca.agentName/agentEmail/agentAddress` when adding UGC; flip `ccpa.doNotSell` / `ccpa.sensitivePII` if you sell or share PII for cross-context behavioural ads; set `modernSlaveryStatementUrl` if turnover ≥ £36M |
| `src/lib/site-config.ts` → `cookieConsent` | Flip `enabled: true` once you wire actual analytics; bump `version` on every policy change |
| `src/lib/tokens.ts` → `BRAND` | The single source of truth for hex literals where CSS custom properties are unavailable (raw WebGL, image generation, global-error boundary) |

## Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` | Headline, tagline, description |
| About | `src/app/about/page.tsx` | Company values, team members, timeline, mission statement |
| Contact | `src/app/contact/page.tsx` | Contact methods, office details, FAQ, form handler |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, features (via `pricing-data.ts`) |
| Features | `src/app/features/page.tsx` | Feature names, descriptions, badge labels, integration names |
| FAQ section | `src/components/sections/faq.tsx` | Generic integration list: replace with the actual platforms you connect to |
| Stats bar | `src/components/sections/stats-bar.tsx` | Four product facts (tools, trial length, matter stages, encryption): replace with your own |

## Auth Pages

| Page | File | Demo Content |
|------|------|-------------|
| Login | `src/app/login/page.tsx` | Trust signals, demo login button, form submission handler |
| Register | `src/app/register/page.tsx` | Plan features, step labels, form submission handler |
| Forgot Password | `src/app/forgot-password/page.tsx` | Security tips, email domain, form handler |
| OAuth provider buttons | `src/app/login/page.tsx`, `src/app/register/page.tsx` | Replace or remove the Google / GitHub SSO buttons and their inline SVG brand colours. These are demo UI only and have no auth wiring |

## Legal & Compliance Pages

The kit ships a structural scaffold only, fill in real values, choose
which regions apply to your audience, and **confirm wording with your own
legal counsel**. See `COMPLIANCE.md` for the full breakdown.

| Page | File | Demo Content |
|------|------|-------------|
| Privacy Policy | `src/app/privacy/page.tsx` | All sections; `LAST_UPDATED` date; references to `SITE_CONFIG.legalEntity.companyName` |
| Terms of Service | `src/app/terms/page.tsx` | All sections; `LAST_UPDATED` date; IP + Governing Law sections wire `SITE_CONFIG.legalEntity.companyName` + `jurisdiction` |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie categories, retention, third-party processors, `LAST_UPDATED` |
| Accessibility | `src/app/accessibility/page.tsx` | `LAST_REVIEWED` date, `KNOWN_LIMITATIONS` array, accessibility-contact email |
| DMCA | `src/app/dmca/page.tsx` | Designated-agent contact (from `SITE_CONFIG.compliance.dmca`); footer link gated on `regions.us` + agent set |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | GPC documentation, manual flow; footer link gated on `regions.us && compliance.ccpa.doNotSell` |
| Security | `src/app/security/page.tsx` | Security practices, certifications, disclosure email |

## Blog

| File | Demo Content |
|------|-------------|
| `src/lib/blog-data.ts` | All blog post metadata (titles, excerpts, categories, dates) |
| `src/app/blog/[slug]/page.tsx` | All blog post body content |
| `src/app/blog/page.tsx` | Blog listing headline and description |
| `src/app/blog/[slug]/blog-post-client.tsx` | Author card bio, CTA section |

## Dashboard

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/dashboard/page.tsx` | KPI stats, activity feed, recent matters. Replace with your real data |
| Matters | `src/app/dashboard/matters/page.tsx` | Kanban columns, sample matter cards (Harrison, Holloway, Blackwood, Nguyen) |
| Conflicts | `src/app/dashboard/conflicts/page.tsx` | Conflict-check results, sample client names, matter cross-references |
| Time | `src/app/dashboard/time/page.tsx` | Time entries, week grid, sample timers |
| Billing | `src/app/dashboard/billing/page.tsx` | Invoice list, revenue chart, sample clients |
| Documents | `src/app/dashboard/documents/page.tsx` | Document list, upload UI, folder structure |
| Contacts | `src/app/dashboard/contacts/page.tsx` | Client cards, contact details, firm affiliations |
| Calendar | `src/app/dashboard/calendar/page.tsx` | Month/week view, sample hearing and deadline events |
| Reports | `src/app/dashboard/reports/page.tsx` | Revenue, utilisation, and matter-type charts |
| Settings | `src/app/dashboard/settings/page.tsx` | Tab labels (rendered from `settings-data.ts`) |
| Dashboard header | `src/components/dashboard/DashboardHeader.tsx` | Logged-in user name and avatar initials. Replace with real auth identity |
| Profile settings | `src/components/dashboard/SettingsProfile.tsx` | Email `defaultValue`: replace with your real account email placeholder |

## Shared Data Files

| File | Demo Content |
|------|-------------|
| `src/components/dashboard/pricing-data.ts` | Plan definitions, feature comparison |
| `src/components/dashboard/settings-data.ts` | TABS list; `INTEGRATIONS` (generic placeholders. Replace with your real integrations); NOTIFICATION_PREFS; INVOICES; AUDIT_LOGS |
| `src/lib/dashboard-data.ts` | Matters, time entries, invoices, contacts, calendar events and activity |
| `src/lib/live-activity-data.ts` | Live activity feed |

## Cookie Consent + Analytics

| File | Behaviour |
|------|-----------|
| `src/components/ui/cookie-consent.tsx` | Banner; renders only when `SITE_CONFIG.cookieConsent.enabled === true` |
| `src/lib/cookie-consent.ts` | Versioned localStorage helpers (`DEFAULT_REJECT.version` derived from config) |
| `src/components/analytics/analytics-scripts.tsx` | Consent-gated GA loader; reads `process.env.NEXT_PUBLIC_GA_ID` |

## How to Find Demo Content

Every file with demo content carries a `/* DEMO_CONTENT */` block at the top:

```bash
grep -rln "/\* DEMO_CONTENT" src/
```
