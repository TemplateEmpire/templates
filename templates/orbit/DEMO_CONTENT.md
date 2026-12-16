# Demo Content Inventory: Orbit

> **Every item below ships as a placeholder and must be replaced with your own content before publishing.**

All project, task, sprint, team, and activity data is fictional. The demo
copy also references third-party platform names (e.g. GitHub, GitLab, Slack,
Figma, Notion, Loom, Zendesk, Datadog, Jira) purely as
placeholder integration/marketing content. Replace these with the platforms
you actually integrate with, or remove them. Swap the mock fixtures for your
real project-management API before production use.

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/lib/site.ts` | Product `name` + `tagline`, `url`, `description`, `twitterHandle`, every `contact.*` email + phone |
| `src/lib/site.ts` → `legalEntity` | Every `REPLACE WITH …` field: companyName, companyNumber, placeOfRegistration, registeredAddress, jurisdiction, vatNumber (when set), regulator/regulatorNumber (when regulated) |
| `src/lib/site.ts` → `regions` | Switch off any region you do not serve (`uk`, `eu`, `us`) |
| `src/lib/site.ts` → `compliance` | Fill in `dmca` agent details when adding UGC; flip CCPA do-not-sell / sensitive-PII flags if you sell or share PII for cross-context behavioural ads; set the Modern Slavery statement URL if turnover ≥ £36M |
| `src/lib/tokens.ts` → `BRAND` | Hex literals for contexts that cannot read CSS custom properties (canvas, the global-error boundary, glow strings). Regenerate after a hue change |

## Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` | Headline, tagline, all section copy |
| Features | `src/app/features/page.tsx` | Feature names, descriptions, badge labels |
| Solutions | `src/app/solutions/page.tsx` | Use-case copy, segment descriptions |
| Solutions: Engineering | `src/app/solutions/engineering/page.tsx` | Segment copy |
| Solutions: Agencies | `src/app/solutions/agencies/page.tsx` | Segment copy |
| Solutions: Enterprises | `src/app/solutions/enterprises/page.tsx` | Segment copy |
| Integrations | `src/app/integrations/page.tsx` | Integration names + descriptions: replace with the actual platforms you connect to |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, feature lists |
| Security | `src/app/security/page.tsx` | Security practices, disclosure email |
| Docs | `src/app/docs/page.tsx` | Documentation index copy. The article links are placeholders (`/#`): point them at your own documentation |
| About | `src/app/about/page.tsx` | Company values, team members, timeline, mission |
| Contact | `src/app/contact/page.tsx` | Contact methods, office details, FAQ, form handler |
| Careers | `src/app/careers/page.tsx` | Open roles, benefits, culture copy |
| Changelog | `src/app/changelog/page.tsx` | Release entries, dates, version copy |
| Blog | `src/app/blog/page.tsx` | Listing headline + all post metadata |

## Marketing Sections

| Section | File | Demo Content |
|---------|------|-------------|
| Hero | `src/components/sections/hero.tsx` | Headline, sub-headline, CTA labels (GSAP kinetic display type) |
| Features | `src/components/sections/features.tsx` | Feature copy and icons |
| Integrations | `src/components/sections/integrations.tsx` | Generic integration list: replace with real platforms |
| Social proof | `src/components/sections/social-proof.tsx` | Logos, testimonials, headline metrics: fabricated; replace with verified figures or remove |
| CTA banner | `src/components/sections/cta-banner.tsx` | Closing CTA copy + button labels |

## Auth Pages

| Page | File | Demo Content |
|------|------|-------------|
| Login | `src/app/login/page.tsx` | Trust signals, demo login button, form submission handler, any SSO provider buttons |
| Register | `src/app/register/page.tsx` | Plan features, step labels, form submission handler |
| Forgot Password | `src/app/forgot-password/page.tsx` | Security tips, email domain, form handler |

## Dashboard (`/app`)

All dashboard data is fictional and sourced from `src/lib/mock-data.ts` and
`src/lib/live-activity-data.ts`.

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/app/page.tsx` | Sprint KPIs, activity feed, project summary |
| Kanban | `src/app/app/kanban/page.tsx` | Board columns, sample issue cards |
| Backlog | `src/app/app/backlog/page.tsx` | Backlog list, priorities, estimates |
| Sprints | `src/app/app/sprints/page.tsx` | Sprint list, burndown, capacity |
| Cycles | `src/app/app/cycles/page.tsx` | Cycle list, progress, velocity |
| Timeline | `src/app/app/timeline/page.tsx` | Gantt-style schedule, milestones |
| Workload | `src/app/app/workload/page.tsx` | Team capacity / workload chart |
| My Issues | `src/app/app/my-issues/page.tsx` | Assigned-issue list |
| Issue detail | `src/app/app/issue/page.tsx` | Issue thread, comments, attachments |
| Inbox | `src/app/app/inbox/page.tsx` | Inbox items, mentions, updates |
| Notifications | `src/app/app/notifications/page.tsx` | Notification list, preferences |
| Activity | `src/app/app/activity/page.tsx` | Activity-log entries |
| Documents | `src/app/app/documents/page.tsx` | Document list, folders, upload UI |
| Reports | `src/app/app/reports/page.tsx` | Velocity, throughput, status charts |
| Settings | `src/app/app/settings/page.tsx` | Workspace settings form fields |
| Empty state | `src/app/app/empty/page.tsx` | Empty-state copy + CTA (template) |

## Dashboard Components

| Component | File | Demo Content |
|-----------|------|-------------|
| Kanban board | `src/components/app/kanban-board.tsx` | Column + card sample data |
| Issue card | `src/components/app/issue-card.tsx` | Sample issue fields |
| Sprint KPIs | `src/components/app/sprint-kpis.tsx` | Metric values |
| Activity feed | `src/components/app/activity-feed.tsx` | Feed entries |
| Timeline view | `src/components/app/timeline-view.tsx` | Schedule rows |
| Workload chart | `src/components/app/workload-chart.tsx` | Capacity figures |
| Workspace settings | `src/components/app/workspace-settings-form.tsx` | Default field values: replace with your real account placeholders |

## Legal & Compliance Pages

The kit ships a structural scaffold only. Fill in real values, choose
which regions apply to your audience, and **confirm wording with your own
legal counsel**. See `COMPLIANCE.md` for the full breakdown.

| Page | File | Demo Content |
|------|------|-------------|
| Privacy Policy | `src/app/privacy/page.tsx` | All sections; last-updated date; references to `SITE.legalEntity.companyName` |
| Terms of Service | `src/app/terms/page.tsx` | All sections; last-updated date; IP + Governing Law wire `SITE.legalEntity` + jurisdiction |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie categories, retention, third-party processors, last-updated |
| Accessibility | `src/app/accessibility/page.tsx` | Last-reviewed date, known-limitations list, accessibility-contact email |
| DMCA | `src/app/dmca/page.tsx` | Designated-agent contact (from `SITE.compliance.dmca`); footer link gated on `regions.us` + agent set |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | GPC documentation, manual opt-out flow; footer link gated on `regions.us` + CCPA do-not-sell flag |

## Cookie Consent + Analytics

| File | Behaviour |
|------|-----------|
| `src/components/ui/cookie-consent.tsx` | Consent banner with per-category toggles and `Reject all` at parity with `Accept all` |
| `src/lib/cookie-consent.ts` | Versioned localStorage helpers: bump `version` on every policy change |
| `src/components/analytics/analytics-scripts.tsx` | Consent-gated GA loader; reads `process.env.NEXT_PUBLIC_GA_ID` |

## How to Find Demo Content

The infrastructure, mock-data, analytics, and compliance files that ship
placeholder logic or fixtures carry a `/* DEMO_CONTENT` block at the top.
Surface those with:

```bash
grep -rln "/\* DEMO_CONTENT" src/
```

This marker is **not** exhaustive: marketing and dashboard *page* copy
(headlines, feature descriptions, pricing, testimonials, metrics, sample
issues, including strings like "To import your issues" in
`src/components/sections/hero.tsx` and the enterprise copy in
`src/app/features/page.tsx`) is written inline without the marker. Use the
per-page and per-section tables above as the authoritative inventory of
everything to replace before publishing.
