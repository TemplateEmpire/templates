# Demo Content Inventory: Mise (Food & Beverage)

> **Every item below ships as a placeholder and must be replaced with your own content before publishing.**

The kit ships zero integration code. Marketing copy uses **vendor-neutral
phrasing** by default ("major POS systems", "leading review platforms",
"delivery aggregators"). Dashboard mock data and a handful of demo surfaces
do reference specific third-party brand names (e.g. Google, OpenTable,
TripAdvisor, Yelp on the in-product Reviews inbox; UberEats / Deliveroo /
DoorDash on the Ghost Kitchens solutions card) purely to make the
demo UI render with plausible labels. These are flagged with
`/* DEMO_CONTENT */` markers and **must be scrubbed before publishing**,
either swap for the integrations you actually ship, or rephrase to your
own vendor-neutral wording. See the inventory below for the exact file
list.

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
| Features | `src/app/features/page.tsx` | Course copy, accompaniments, footnote chips |
| Solutions | `src/app/solutions/page.tsx` | Use-case cards (Full-service · Bars · Cafés · Ghost kitchens) |
| FAQ section | `src/components/sections/faq.tsx` | F&B-specific Q&A: replace with your venue's typical questions |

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
| Dashboard overview | `src/app/dashboard/page.tsx` | KPIs, 7-day cover bar chart, tonight's reservations list, quick-jump grid |
| Reservations | `src/app/dashboard/reservations/page.tsx` | `InteractiveFloorPlan` widget + upcoming-reservations sidebar |
| Menu | `src/app/dashboard/menu/page.tsx` | `MenuBoard`: categories, modifiers, allergen badges, 86'd toggle |
| Orders | `src/app/dashboard/orders/page.tsx` | `KitchenDisplayBoard`: four-column kanban with countdown ticker |
| Inventory | `src/app/dashboard/inventory/page.tsx` | Stock list + waste log |
| Staff | `src/app/dashboard/staff/page.tsx` | `ShiftCalendar` + roster |
| Analytics | `src/app/dashboard/analytics/page.tsx` | KPIs + `RevenueHeatmap` (24h × 7d) + cover trend |
| Reviews | `src/app/dashboard/reviews/page.tsx` | `ReviewAggregator` (Google · TripAdvisor · Yelp) with reply composer |
| Settings | `src/app/dashboard/settings/page.tsx` | Tab labels (rendered from `settings-data.ts`) |
| Mock data | `src/lib/dashboard-data.ts` | All dashboard arrays: tables, reservations, menu items, orders, inventory, waste log, shifts, roster, reviews, KPIs, 7-day cover series, 24×7 revenue heatmap |

## Shared Data Files

| File | Demo Content |
|------|-------------|
| `src/components/dashboard/pricing-data.ts` | Plan definitions, feature comparison |
| `src/components/dashboard/settings-data.ts` | TABS list; `INTEGRATIONS` (generic placeholders. Replace with your real integrations); NOTIFICATION_PREFS; INVOICES; AUDIT_LOGS |

## Cookie Consent + Analytics

| File | Behaviour |
|------|-----------|
| `src/components/ui/cookie-consent.tsx` | Banner; renders only when `SITE_CONFIG.cookieConsent.enabled === true` |
| `src/lib/cookie-consent.ts` | Versioned localStorage helpers (`DEFAULT_REJECT.version` derived from config) |
| `src/components/analytics/analytics-scripts.tsx` | Consent-gated GA loader; reads `process.env.NEXT_PUBLIC_GA_ID` |

## Third-Party Vendor Names: Where They Appear

These files reference specific third-party brand names for demo plausibility
only. The kit ships zero integration code with any of these vendors. Scrub
before publishing.

| File | Vendor names | Recommended action |
|------|--------------|--------------------|
| `src/lib/dashboard-data.ts` | OpenTable, Google (reservation source); Google, TripAdvisor, Yelp (review source) | Replace with the integrations you actually ship, or remove the source label |
| `src/app/dashboard/reviews/page.tsx` | Google, TripAdvisor, Yelp | Replace with the review platforms you actually integrate |
| `src/app/dashboard/reservations/page.tsx` | OpenTable | Replace with the reservation source labels you actually integrate |
| `src/app/dashboard/_config/nav.ts` | Google, TripAdvisor, Yelp | Replace with the review platforms you actually integrate |
| `src/components/dashboard/ReviewAggregator.tsx` | Google, TripAdvisor, Yelp | Replace with the review platforms you actually integrate |

Marketing surfaces (`src/app/page.tsx` sections, `src/app/features/page.tsx`,
`src/app/solutions/page.tsx`, `src/components/sections/*.tsx`,
`src/components/dashboard/pricing-data.ts`) use vendor-neutral phrasing
("major POS systems", "leading review platforms", "delivery aggregators",
"third-party reservation sync") and do not need a vendor-name scrub.

## How to Find Demo Content

Every file with demo content carries a `/* DEMO_CONTENT */` block at the top:

```bash
grep -rln "/\* DEMO_CONTENT" src/
```

That is the canonical marker, earlier `/* ── DEMO CONTENT ── */` and
`/** CUSTOMISE … */` variants have been standardised on the canonical form
so deterministic content-scan tooling matches uniformly.
