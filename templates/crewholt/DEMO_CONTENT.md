# Sample content: Crewholt

> **Everything below is sample content. Replace it with your own before publishing.**

People, companies, salaries, reviews and candidates are invented. Integration names are
generic: replace them with the services you really connect to.

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/lib/site.ts` | Product `name` + `tagline`, `url`, `description`, every `contact.*` email + phone, every `social.*` URL |
| `src/lib/site.ts` → `legalEntity` | Every `REPLACE WITH …` field, companyName, companyNumber, placeOfRegistration, registeredAddress, jurisdiction, vatNumber (when set), regulator (when regulated) |
| `src/lib/site.ts` → `regions` | Switch off any region you do not serve (`uk`, `eu`, `us`) |
| `src/lib/site.ts` → `compliance` | Fill in `dmca.agentName/agentEmail/agentAddress` when adding UGC; flip `ccpa.doNotSell` / `ccpa.sensitivePII` if you sell or share PII for cross-context behavioural ads; set `modernSlaveryStatementUrl` if turnover ≥ £36M |
| `src/lib/site.ts` → `cookieConsent` | Flip `enabled: true` once you wire actual analytics; bump `version` on every policy change |
| `src/lib/site.ts` → `NAV_LINKS` / `DASHBOARD_NAV_LINKS` | Navigation labels and routes |
| `src/lib/tokens.ts` → `SCENE_COLORS` | Brand colours for the React Three Fiber `HeroScene` (a `nodes` hex array + a `line` colour string), where CSS custom properties cannot be read. (`BRAND` in the same file holds the brand hexes for the global-error boundary + `opengraph-image`.) |

## Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` | Headline, tagline, description, hero scene |
| Features | `src/app/features/page.tsx` | Feature names, descriptions, badge labels |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, feature comparison |
| Solutions | `src/app/solutions/page.tsx` | Solution overviews |
| Solutions: Enterprise | `src/app/solutions/enterprise/page.tsx` | Segment copy |
| Solutions: Mid-Market | `src/app/solutions/mid-market/page.tsx` | Segment copy |
| Solutions: Startups | `src/app/solutions/startups/page.tsx` | Segment copy |
| Integrations | `src/app/integrations/page.tsx` | Generic integration list: replace with the actual platforms you connect to |
| About | `src/app/about/page.tsx` | Company values, team members, timeline, mission statement |
| Blog | `src/app/blog/page.tsx` | Blog listing headline, description, post cards |
| Careers | `src/app/careers/page.tsx` | Open roles, perks, culture copy |
| Contact | `src/app/contact/page.tsx` | Contact methods, office details, FAQ, form handler |
| FAQ | `src/app/faq/page.tsx` | Question + answer pairs |
| Docs | `src/app/docs/page.tsx` | Documentation index and sample articles |
| Security | `src/app/security/page.tsx` | Security practices and disclosure email: describe only what you really do |
| Changelog | `src/app/changelog/page.tsx` | Product changelog entries |

## Auth Pages

| Page | File | Demo Content |
|------|------|-------------|
| Login | `src/app/login/page.tsx` | Trust signals, demo login button, form submission handler |
| Register | `src/app/register/page.tsx` | Plan features, step labels, form submission handler |
| Forgot Password | `src/app/forgot-password/page.tsx` | Security tips, email domain, form handler |

## Legal & Compliance Pages

The kit ships a structural scaffold only, fill in real values, choose
which regions apply to your audience, and **confirm wording with your own
legal counsel**. See `COMPLIANCE.md` for the full breakdown.

| Page | File | Demo Content |
|------|------|-------------|
| Privacy Policy | `src/app/privacy/page.tsx` | All sections; `LAST_UPDATED` date; references to `SITE_CONFIG.legalEntity.companyName` |
| Terms of Service | `src/app/terms/page.tsx` | All sections; `LAST_UPDATED` date; IP + Governing Law sections wire `SITE_CONFIG.legalEntity.companyName` + `jurisdiction` |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie categories, retention, third-party processors, `LAST_UPDATED` |
| Accessibility | `src/app/accessibility/page.tsx` | `LAST_REVIEWED` date, known-limitations list, accessibility-contact email |
| DMCA | `src/app/dmca/page.tsx` | Designated-agent contact (from `SITE_CONFIG.compliance.dmca`); footer link gated on `regions.us` + agent set |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | GPC documentation, manual flow; footer link gated on `regions.us && compliance.ccpa.doNotSell` |

## Dashboard

| Page | File | Demo Content |
|------|------|-------------|
| People overview | `src/app/dashboard/page.tsx` | KPI stats, activity feed, headline metrics |
| Directory | `src/app/dashboard/directory/page.tsx` | Employee cards, contact details, departments |
| Org Chart | `src/app/dashboard/org-chart/page.tsx` | Reporting hierarchy, sample employee nodes |
| Leave / PTO | `src/app/dashboard/leave/page.tsx` | Leave calendar, sample requests and balances |
| Performance | `src/app/dashboard/performance/page.tsx` | Review cycles, goals, ratings |
| Recruitment | `src/app/dashboard/recruitment/page.tsx` | Pipeline columns, sample applicants and roles |
| Payroll | `src/app/dashboard/payroll/page.tsx` | Pay runs, sample salary figures, deductions |
| Benefits | `src/app/dashboard/benefits/page.tsx` | Benefit plans, enrolment data, providers |
| Onboarding | `src/app/dashboard/onboarding/page.tsx` | Onboarding checklist, sample new-starter flow |
| Reports | `src/app/dashboard/reports/page.tsx` | Headcount, attrition, and utilisation charts |
| Teams | `src/app/dashboard/team/page.tsx` | Team groupings, sample members |
| Approvals | `src/app/dashboard/approvals/page.tsx` | Pending approval queue, sample requests |
| Settings | `src/app/dashboard/settings/page.tsx` | Workspace settings, tab labels |
| Empty state | `src/app/dashboard/empty/page.tsx` | Empty-state illustration and copy |

## Shared Data Files

| File | Demo Content |
|------|-------------|
| `src/lib/mock-data.ts` | Employee, org-chart, leave, performance, recruitment, payroll, and benefits sample records. Replace with your real HRIS / ATS data |
| `src/lib/live-activity-data.ts` | Sample live-activity feed entries |

## Cookie Consent + Analytics

| File | Behaviour |
|------|-----------|
| `src/components/ui/cookie-consent.tsx` | Banner; renders per `SITE_CONFIG.cookieConsent.enabled` |
| `src/components/analytics/analytics-scripts.tsx` | Consent-gated GA loader; reads `process.env.NEXT_PUBLIC_GA_ID` |

## How to Find Demo Content

The inventory tables above are the authoritative list of everything that
ships as a placeholder or mock data. As a quick helper, many of the most
copy-heavy files also carry a `/* DEMO_CONTENT` marker comment at the top:

```bash
grep -rln "/\* DEMO_CONTENT" src/
```

Note this grep is **not** exhaustive, the marker is only applied to a
subset of files (most marketing/dashboard `page.tsx` files do not carry it).
Use it as a starting point, but rely on the tables above to be sure you have
replaced every piece of demo content before publishing.
