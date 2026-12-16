# Sample content: Tendholt

> **Every item below ships as a placeholder and must be replaced with your own content before publishing.**

Tendholt ships vendor-neutral: the demo bookings, client names, services, prices,
reviews, and metrics are fabricated. When you wire real integrations, replace the
generic placeholders with the actual vendor names + the brand colours those vendors
mandate.

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/lib/site-config.ts` | Product `name` ("Tendholt") + `tagline` ("Run your thing. Beautifully."), `url`, all `metadata`, every `contact.*` email, `api.baseUrl` / `api.sdkPackage`, every `social.*` URL |
| `src/lib/site-config.ts` → `legalEntity` | Every `REPLACE WITH …` field, companyName, companyNumber, placeOfRegistration, registeredAddress, jurisdiction, vatNumber (when set), regulator (only if a regulated profession) |
| `src/lib/site-config.ts` → `regions` | Switch off any region you do not serve (`uk`, `eu`, `us`, `ca`, `au`) |
| `src/lib/site-config.ts` → `compliance` | Fill in `dmca.agentName/agentEmail/agentAddress` when adding UGC; flip `ccpa.doNotSell` / `ccpa.sensitivePII` if you sell or share PII for cross-context behavioural ads; set the Modern Slavery statement URL if turnover ≥ £36M |
| `src/lib/site-config.ts` → `cookieConsent` | Flip `enabled: true` once you wire actual analytics; bump `version` on every policy change |
| `src/lib/tokens.ts` → `BRAND` | The single source of truth for hex literals where CSS custom properties are unavailable (the WebGL ambient-glow shader, raw Canvas, global-error boundary), sage/moss green, hue 130° |

## Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` | Headline, tagline, description |
| Landing hero | `src/components/sections/hero.tsx` | Mock calendar appointments (client initials, services, durations), product facts, integration names |
| Features | `src/app/features/page.tsx` | Feature names, descriptions, badge labels |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, features (via `pricing-data.ts`) |
| Solutions | `src/app/solutions/page.tsx` | Four use-case cards (Fitness & Wellness, Beauty & Grooming, Pet Services, Home Services), per-vertical callouts, testimonials |
| About | `src/app/about/page.tsx` | Company story, mission, timeline, team grid |
| Contact | `src/app/contact/page.tsx` | Contact methods, department selector copy, response-time indicators, form handler |
| Docs | `src/app/docs/page.tsx` | Help-centre / documentation hub copy |
| Section components | `src/components/sections/*.tsx` | `features.tsx`, `how-it-works.tsx`, `pricing-preview.tsx`, `dashboard-tease.tsx`, `cta.tsx`, `faq.tsx`: all headline/body copy and any integration list |

## Auth Pages

| Page | File | Demo Content |
|------|------|-------------|
| Login | `src/app/login/page.tsx` | Trust signals, social login buttons (Google / Apple), form submission handler |
| Register | `src/app/register/page.tsx` | Two-step wizard copy, business-type selector options, form handler (steps in `RegisterAccountStep.tsx`, `RegisterBusinessStep.tsx`) |
| Forgot Password | `src/app/forgot-password/page.tsx` | Reset-flow copy, email domain, form handler |
| OAuth provider buttons | `src/app/login/page.tsx`, `src/app/register/page.tsx` | Replace or remove the Google / Apple SSO buttons and their inline SVG brand colours, demo UI only, no auth wiring |

## Legal & Compliance Pages

The kit ships a structural scaffold only, fill in real values, choose which
regions apply to your audience, and **confirm wording with your own legal
counsel**. See `COMPLIANCE.md` for the full breakdown.

| Page | File | Demo Content |
|------|------|-------------|
| Privacy Policy | `src/app/privacy/page.tsx` | All sections; `LAST_UPDATED` date; references to `SITE_CONFIG.legalEntity.companyName` |
| Terms of Service | `src/app/terms/page.tsx` | All sections; `LAST_UPDATED` date; IP + Governing Law sections wire `SITE_CONFIG.legalEntity.companyName` + `jurisdiction` |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie categories, retention, third-party processors, `LAST_UPDATED` |
| Accessibility | `src/app/accessibility/page.tsx` | `LAST_REVIEWED` date, known-limitations array, accessibility-contact email |
| Security | `src/app/security/page.tsx` | Security practices, certifications, disclosure email |
| DMCA | `src/app/dmca/page.tsx` | Designated-agent contact (from `SITE_CONFIG.compliance.dmca`); footer link gated on `regions.us` + agent set |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | GPC documentation, manual opt-out flow; footer link gated on `regions.us && compliance.ccpa.doNotSell` |

## Blog

| File | Demo Content |
|------|-------------|
| `src/app/blog/page.tsx` | Blog listing headline, description, featured-post hero |
| `src/app/blog/[slug]/page.tsx` | All blog post body content; category badges; related posts |
| `src/lib/blog-data.ts` | Post metadata (titles, excerpts, categories, Business Tips / Success Stories / Product News, dates, read-time) |

## Dashboard

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/dashboard/page.tsx` | Today's booking count, week-revenue card with sparkline, active-client count, next-appointment card, 7-day revenue bar chart, upcoming-appointments list |
| Calendar | `src/app/dashboard/calendar/page.tsx` | Day/week appointment slots (client names, services), available-slot indicators, unconfirmed-booking badges |
| Clients | `src/app/dashboard/clients/page.tsx` | Client profile cards (avatars, visit counts, last-visit dates, notes previews, loyalty tier badges, Bronze / Silver / Gold) |
| Bookings | `src/app/dashboard/bookings/page.tsx` | Upcoming / Past / Cancelled rows (client, service, date/time, duration, status badges) |
| Services | `src/app/dashboard/services/page.tsx` | Service catalogue items (name, price, duration, active/hidden toggle), package bundles |
| Payments | `src/app/dashboard/payments/page.tsx` | Transaction log (client, service, amount, tip, method, date), outstanding balances, weekly revenue chart, payout indicator |
| Reviews | `src/app/dashboard/reviews/page.tsx` | Star-rating distribution chart, review list (client, rating, comment, date), response composer, platform-source badges |
| Settings | `src/app/dashboard/settings/page.tsx` | Business-profile form, opening-hours grid, staff member cards, notification toggles (sub-panels in `Settings*.tsx`, data in `settings-data.ts`) |
| Dashboard chrome | `src/components/dashboard/DashboardHeader.tsx`, `DashboardSidebar.tsx` | Logged-in user name, avatar initials, nav labels. Replace with real auth identity |
| Sample records | `src/lib/tendholt-mock-data.ts`, `src/lib/live-activity-data.ts` | Clients, bookings, services, payments, reviews, revenue and the live activity feed |
| Shared data | `src/components/dashboard/pricing-data.ts`, `settings-data.ts` | Plan definitions, feature comparison; TABS / integrations / notification prefs |

## Cookie Consent + Analytics

| File | Behaviour |
|------|-----------|
| `src/components/ui/cookie-consent.tsx` | Banner; renders only when `SITE_CONFIG.cookieConsent.enabled === true` |
| `src/components/analytics/analytics-scripts.tsx` | Consent-gated GA loader; reads `process.env.NEXT_PUBLIC_GA_ID` |

## How to Find Demo Content

Every file with demo content carries a `/* DEMO_CONTENT` block at the top:

```bash
grep -rln "/\* DEMO_CONTENT" src/
```
