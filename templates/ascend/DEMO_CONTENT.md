# Sample content: Ascend

> **Everything below is sample content. Replace it with your own before publishing.**

The kit ships vendor-neutral: no third-party brand names appear in shared templates. All
course titles, learner names, emails, grades, credentials, and headline metrics are
fictional. When you wire real integrations (an LMS API, analytics, SSO), replace the
generic placeholders with your actual data and the brand colours those vendors mandate.

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/lib/site.ts` | Product `name` + `tagline`, `description`, `url`, `ogImage`, every `contact.*` email + `phone`, `legal.company` + `year` |
| `src/lib/site.ts` → `legalEntity` | Every `REPLACE WITH …` field, companyName, companyNumber, placeOfRegistration, registeredAddress, jurisdiction, vatNumber (when set), regulator (when regulated) |
| `src/lib/site.ts` → `regions` | Switch off any region you do not serve (`uk`, `eu`, `us`) |
| `src/lib/site.ts` → `compliance` | Fill in `dmca.agentName` / `agentEmail` / `agentAddress` when adding UGC; flip `ccpa.doNotSell` / `ccpa.sensitivePII` if you sell or share PII for cross-context behavioural ads; set `modernSlaveryStatementUrl` if turnover is at or above £36M |
| `src/lib/site.ts` → `cookieConsent` | Flip `enabled: true` once you wire actual analytics; bump `version` on every policy change |
| `src/lib/site.ts` → `NAV_LINKS` / `DASHBOARD_NAV_LINKS` | Navigation labels + routes |

## Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` | Headline, tagline, metadata, section copy |
| About | `src/app/about/page.tsx` | Mission, values, team members, timeline |
| Features | `src/app/features/page.tsx` | Feature names, descriptions, badge labels |
| Solutions | `src/app/solutions/page.tsx` | Solution overview copy |
| Solutions: Corporate | `src/app/solutions/corporate/page.tsx` | Corporate L&D use-case copy |
| Solutions: K-12 | `src/app/solutions/k-12/page.tsx` | K-12 use-case copy |
| Solutions: Universities | `src/app/solutions/universities/page.tsx` | Higher-ed use-case copy |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, feature comparison |
| Docs | `src/app/docs/page.tsx` | Guide links, code snippets, base URL |
| Blog | `src/app/blog/page.tsx` | Article listing headline, post metadata |
| Security | `src/app/security/page.tsx` | Security practices and disclosure email: describe only what you really do |

## Marketing Sections (shared)

| File | Demo Content |
|------|-------------|
| `src/components/sections/hero.tsx` | Headline, sub-copy, CTA labels |
| `src/components/sections/hero-skill-rings.tsx` | Skill-ring labels + target percentages |
| `src/components/sections/features.tsx` | Feature cards |
| `src/components/sections/curriculum-progress.tsx` | Sample curriculum / module data |
| `src/components/sections/social-proof.tsx` | Testimonials: made up; replace with real quotes you have permission to use |
| `src/components/sections/pricing-teaser.tsx` | Teaser plan data |
| `src/components/sections/cta-banner.tsx` | CTA copy |

## Auth Pages

| Page | File | Demo Content |
|------|------|-------------|
| Login | `src/app/login/page.tsx` | Trust signals, demo login button, form handler, any SSO buttons |
| Register | `src/app/register/page.tsx` | Plan features, step labels, form handler |
| Forgot Password | `src/app/forgot-password/page.tsx` | Security tips, email domain, form handler |

## Legal & Compliance Pages

The kit ships a structural scaffold only, fill in real values, choose which regions
apply to your audience, and **confirm wording with your own legal counsel**. See
`COMPLIANCE.md` for the full breakdown.

| Page | File | Demo Content |
|------|------|-------------|
| Privacy Policy | `src/app/privacy/page.tsx` | All sections; last-updated date; references to `SITE_CONFIG.legalEntity.companyName` |
| Terms of Service | `src/app/terms/page.tsx` | All sections; IP + governing-law sections wire `companyName` + `jurisdiction` |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie categories, retention, third-party processors |
| Accessibility | `src/app/accessibility/page.tsx` | Last-reviewed date, known-limitations list, accessibility-contact email |
| DMCA | `src/app/dmca/page.tsx` | Designated-agent contact (from `SITE_CONFIG.compliance.dmca`); footer link gated on `regions.us` + agent set |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | GPC documentation, manual flow; footer link gated on `regions.us` and `compliance.ccpa.doNotSell` |

## Dashboard (instructor / admin LMS)

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/dashboard/page.tsx` | KPI stats, activity feed, recent courses |
| Course Catalog | `src/app/dashboard/catalog/page.tsx` | Course cards, categories |
| Skill Matrix | `src/app/dashboard/skill-matrix/page.tsx` | Team competency heatmap (`teamMembers`, `skills` from `mock-data.ts`) |
| Course Builder | `src/app/dashboard/course-builder/page.tsx` | Module / lesson sequencer sample data |
| Student Roster | `src/app/dashboard/roster/page.tsx` | Learner list, sample names + emails |
| Gradebook | `src/app/dashboard/gradebook/page.tsx` | Grades, assignment columns |
| Assessments | `src/app/dashboard/assessments/page.tsx` | Quiz / assessment sample data |
| Certificates | `src/app/dashboard/certificates/page.tsx` | Certificate templates, issued samples |
| Credentials | `src/app/dashboard/credentials/page.tsx` | Verified badge / credential viewer data |
| Forums | `src/app/dashboard/forums/page.tsx` | Discussion threads, sample posts |
| Video Library | `src/app/dashboard/videos/page.tsx` | Video metadata, thumbnails |
| Analytics | `src/app/dashboard/analytics/page.tsx` | Completion rates, ROI metrics, charts |
| Settings | `src/app/dashboard/settings/page.tsx` | Tab labels, profile data, integrations |
| Empty State | `src/app/dashboard/empty/page.tsx` | Empty-state template copy |

## Learner Portal

| Page | File | Demo Content |
|------|------|-------------|
| Portal Overview | `src/app/portal/page.tsx` | Enrolled courses, progress summary |
| Courses | `src/app/portal/courses/page.tsx` | Enrolled course cards |
| Assignments | `src/app/portal/assignments/page.tsx` | Assignment list, due dates |
| Progress | `src/app/portal/progress/page.tsx` | Progress charts, completion data |
| Certificates | `src/app/portal/certificates/page.tsx` | Earned certificate samples |
| Profile | `src/app/portal/profile/page.tsx` | Learner profile fields, avatar initials |

## Dashboard Components

| File | Demo Content |
|------|-------------|
| `src/components/dashboard/skill-heatmap.tsx` | Heatmap cells / legend |
| `src/components/dashboard/course-card.tsx` | Course card layout |
| `src/components/dashboard/credential-card.tsx` | Credential card layout |
| `src/components/dashboard/learner-stats.tsx` | Stat tiles |
| `src/components/dashboard/module-builder.tsx` | Module builder sample data |
| `src/components/dashboard/team-analytics.tsx` | Analytics chart data |

## Shared Data Files

| File | Demo Content |
|------|-------------|
| `src/lib/mock-data.ts` | All course / instructor / student / assessment / credential fixtures, fictional names, emails, grades, course titles, progression data |
| `src/lib/live-activity-data.ts` | LiveActivityRail event pool: course completions, quiz passes, enrolments, cohort launches |

## Cookie Consent + Analytics

| File | Behaviour |
|------|-----------|
| `src/components/ui/cookie-consent.tsx` | Banner; renders only when `SITE_CONFIG.cookieConsent.enabled === true` |
| `src/components/analytics/analytics-scripts.tsx` | Consent-gated GA loader; reads `process.env.NEXT_PUBLIC_GA_ID` |

## How to Find Demo Content

The tables above are the full list. The shared data files also start with a
`/* DEMO_CONTENT` comment:

```bash
grep -rln "/\* DEMO_CONTENT" src/
```
