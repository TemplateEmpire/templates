# Demo Content: Replace Before Launch

All content in this template is fictional placeholder data for demonstration purposes only.
Replace the following before deploying to production.

## High Priority (Legal Risk)

| File | What to Replace |
|------|----------------|
| `src/components/marketing/hero-section-desktop.tsx`, `hero-section-mobile.tsx` | Trust bar company names (TRUSTED array) + stats (STATS array) |
| `src/components/marketing/testimonials-section.tsx` | Customer quotes and role descriptions |
| `src/components/marketing/pricing-plans.tsx` | Full /pricing tiers: prices, feature bullets, trial length, refund policy |
| `src/components/marketing/pricing-section.tsx` | Homepage compact pricing summary (same numbers as pricing-plans) |
| `src/components/marketing/pricing-faq.tsx` | Pricing FAQ answers: trials, refunds, security posture, stack support |
| `src/components/marketing/pricing-compare.tsx` | /pricing plan comparison matrix: feature names, tier availability, limits |
| `src/app/about/page.tsx` | Team member names, bios, and role descriptions |
| `src/components/marketing/about-counters.tsx` | Impact metrics (tCO₂e tracked, companies, countries) |
| `src/app/security/page.tsx` | RBAC claims, MFA policy, IRP timelines, disclosure windows |
| `src/app/privacy/page.tsx` | Security section: controls described as mapped to SOC 2 and ISO 27001 |
| `src/app/gdpr/page.tsx` | Cloud provider and region claims in Sub-processors section. Replace with actual provider |
| `src/app/solutions/consultants/page.tsx` | SOC 2 compliance claim in Data Isolation feature. Replace with actual status |
| `src/app/solutions/enterprise/page.tsx` | SOC 2 Type II compliance claim in SSO & Security feature. Replace with actual status |
| `src/app/status/page.tsx` | Service names, uptime percentages, incident history |
| `src/app/dashboard/reports/page.tsx` | Report titles, emission figures, company names |
| `src/app/dashboard/page.tsx` | Dashboard KPI cards: totals, reduction targets, year-over-year numbers |
| `src/app/dashboard/emission-factors/page.tsx` | Factor kgCO2e values: illustrative only, NOT fit for real carbon accounting |
| `src/app/dashboard/offsets/page.tsx` | Carbon credit portfolio (project names, tonnes, registry, price per tonne) |
| `src/app/careers/page.tsx` | Open roles, salary bands, benefits, hiring-process steps |
| `src/app/dashboard/settings/page.tsx` | Organisation name, reporting period defaults, notification preferences |
| `src/components/dashboard/notification-dropdown.tsx` | Notification titles, bodies, timestamps, unread counts |
| `src/components/dashboard/user-menu-dropdown.tsx` | Organisation name ("Acme Corp"), team label ("ESG Team"), avatar initials |

## Medium Priority (Brand)

| File | What to Replace |
|------|----------------|
| `src/config/site.ts` | All brand identity (name, domain, emails, legal entity) |
| `src/lib/blog-content.ts` | Blog article content (author names reference demo team) |
| `src/lib/emissions-data.ts` | Dashboard mock data and vendor names |
| `src/app/dashboard/emission-factors/page.tsx` | Emission factor values and source citations |
| `src/components/marketing/site-footer.tsx` | Footer tagline and "GHG Protocol Aligned" chip |
| `src/components/marketing/integration-logos.tsx` | Integration brand names (Boreal, Helio, Gravity, Anvil, Beacon, Kestrel, Pivot Labs, Verdaco, all fictional). Replace with your real integration partners; logos render as "integrates with", not endorsements. |

## Low Priority (Polish)

| File | What to Replace |
|------|----------------|
| `src/app/changelog/page.tsx` | Version history entries |
| `src/app/integrations/page.tsx` | Integration names and descriptions |
| `src/app/about/page.tsx` | Founding story narrative (names reference demo team) |

---

Every file listed above ships with a `/* DEMO_CONTENT */` block comment at
the top. Hand-edited demo data arrays carry a `// CUSTOMISE:` comment near
their definition (e.g. `PLANS` in `pricing-plans.tsx`, `FEATURES` in
`pricing-compare.tsx`, `NOTIFICATIONS` in `notification-dropdown.tsx`,
`STATS`/`TRUSTED` in the two hero files).

Seven pages carry an amber `<DemoNotice />` banner calling out
that their data is illustrative: `/pricing`, `/dashboard`,
`/dashboard/reports`, `/dashboard/emission-factors`, `/dashboard/offsets`,
`/dashboard/settings`, `/status`.

The emission-factor kgCO2e values in `dashboard/emission-factors/page.tsx`
are illustrative only and must not be relied on for real carbon reporting.
They exist to demonstrate the UI, not to provide a factor library.
