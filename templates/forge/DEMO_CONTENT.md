# Demo Content Inventory: Forge DevTools

> **Every item below must be replaced with your own content before publishing.**

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/lib/site-config.ts` | Product name, URL, metadata, contact emails, API config, social links |

## Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` | Headline, tagline, hero description |
| About | `src/app/about/page.tsx` | Company values, team members, timeline, mission statement |
| Contact | `src/app/contact/page.tsx` | Contact methods, office details, FAQ, form handler |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, feature lists |
| Docs | `src/app/docs/page.tsx` | SDK package name, guide links |
| Careers | `src/app/careers/page.tsx` | Job listings, team names, descriptions |
| Status | `src/app/status/page.tsx` | Service status entries, incident history |

## Auth Pages

| Page | File | Demo Content |
|------|------|-------------|
| Login | `src/app/login/page.tsx` | Trust signals, demo login button, form handler |
| Register | `src/app/register/page.tsx` | Plan features, form handler |
| Forgot Password | `src/app/forgot-password/page.tsx` | Security tips, form handler |

## Legal & Compliance Pages

| Page | File | Demo Content |
|------|------|-------------|
| Terms | `src/app/terms/page.tsx` | All legal sections: acceptance, accounts, usage, billing, IP, liability |
| Privacy | `src/app/privacy/page.tsx` | All privacy sections: collection, use, sharing, security, rights |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie names, descriptions, analytics provider |
| Cookie Consent | `src/lib/cookie-consent.ts`, `src/components/ui/cookie-consent.tsx`, `src/components/analytics/analytics-scripts.tsx` | Consent categories, analytics provider, storage keys, disclosure copy |
| Accessibility | `src/app/accessibility/page.tsx` | `LAST_REVIEWED` date, `KNOWN_LIMITATIONS` array: fill after each audit |
| Security | `src/app/security/page.tsx` | Security programme details, reporting workflow, response targets |
| DMCA / Copyright | `src/app/dmca/page.tsx` | Fill `SITE_CONFIG.compliance.dmca.agentName/Email/Address`; register agent with US Copyright Office |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | Toggle `SITE_CONFIG.compliance.ccpa.doNotSell = true` if you actually sell/share PII for cross-context behavioural ads; build a server-side opt-out flow |

## Blog

| File | Demo Content |
|------|-------------|
| `src/app/blog/page.tsx` | Blog listing with post metadata (titles, excerpts, categories, dates) |
| `src/app/blog/[slug]/client.tsx` | All blog post body content, author card, CTA section |

## Changelog

| File | Demo Content |
|------|-------------|
| `src/app/changelog/page.tsx` | Release entries with version numbers, dates, and feature lists |

## Dashboard Pages

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/dashboard/page.tsx` | Dashboard summary stats, recent activity |
| Analytics | `src/app/dashboard/analytics/page.tsx` | Chart data, usage metrics, time-series data |
| Logs | `src/app/dashboard/logs/page.tsx` | Log entries, request/response samples |
| API Keys | `src/app/dashboard/api-keys/page.tsx` | Sample key names, scopes, usage dates |
| Webhooks | `src/app/dashboard/webhooks/page.tsx` | Webhook endpoints, event types, delivery logs |
| CLI & SDK | `src/app/dashboard/cli-sdk/page.tsx` | SDK code snippets, install commands |
| Team | `src/app/dashboard/team/page.tsx` | Team member names, roles, avatars |
| Billing | `src/app/dashboard/billing/page.tsx`, `src/app/dashboard/billing/billing-sections.tsx` | Invoice history, plan details, payment methods |
| Audit Log | `src/app/dashboard/audit/page.tsx` | Audit trail entries, user actions |
| Settings | `src/app/dashboard/settings/page.tsx` | Settings tabs, profile data, notification preferences |
| Playground | `src/app/dashboard/playground/page.tsx` | API playground requests, response samples |
| Projects | `src/app/dashboard/empty/page.tsx` | First-project onboarding, setup form, quick-start guides |

## Shared Data Files

| File | Demo Content |
|------|-------------|
| `src/app/docs/_components/docs-data.ts` | Documentation sidebar items, example API request/response |
| `src/app/docs/_components/docs-content.tsx` | Quickstart guide text, installation instructions |
| `src/app/dashboard/playground/_components/playground-data.ts` | Playground request/response templates |

## Shared Components with Demo Content

| File | Demo Content |
|------|-------------|
| `src/components/sections/testimonials.tsx` | Customer quotes, names, titles, companies |
| `src/components/sections/integration-logos.tsx` | Integration partner logos and names |
| `src/components/sections/api-flow-section.tsx` | API flow labels, requests, and response examples |
| `src/components/sections/analytics-charts.tsx` | Chart labels and illustrative values |
| `src/components/sections/code-showcase.tsx` | SDK code snippet with package imports |
| `src/components/sections/contact-form.tsx` | Demo contact form labels and helper copy |
| `src/components/sections/cta-section.tsx` | CTA terminal command and conversion copy |
| `src/components/sections/features-grid.tsx` | Feature cards, proof points, and labels |
| `src/components/sections/hero-cli.tsx` | Hero terminal commands and output |
| `src/components/sections/hero-section.tsx` | Hero copy, partner-placeholder framing, and trust strip |
| `src/components/sections/sdk-languages.tsx` | Multi-language SDK code samples |
| `src/components/sections/how-it-works.tsx` | Step descriptions, code sample |
| `src/components/sections/metrics-bar.tsx` | Illustrative metric labels and values |
| `src/components/sections/contact-sidebar.tsx` | Contact office, support SLA, and FAQ placeholders |
| `src/components/ui/command-palette-data.ts` | Command palette labels and descriptions |
| `src/components/layout/dashboard-header-actions.tsx` | Demo user name/email in profile dropdown |
| `src/components/layout/dashboard-header-data.ts` | Notification samples, usage figures, release names, maintenance windows |

## How to Find Demo Content

Two kinds of markers ship in the codebase:

1. **File-level header** - `/* DEMO_CONTENT */` at the top of a file whose
   entire contents are illustrative (most section components, the mock
   dashboard data files, and the legal-page bodies).
2. **Inline `[CUSTOMISE: …]` markers**: single-value placeholders the
   you must edit in place (the homepage "Integrates with …" heading,
   the header "live status indicator" pill, the billing "payment processor
   badge", stat-strip numbers, etc.).

**Reality check:** not every file carries a header marker,
pages that compose a screen from already-marked sections (e.g.
`src/app/page.tsx` composing `HeroCli` + `MetricsBar` + `IntegrationLogos`)
intentionally rely on the child component markers rather than adding a
redundant header at the page level.

To enumerate every demo-marked file at the root level:

```
grep -rln "DEMO_CONTENT" src/
```

To enumerate every inline placeholder waiting to be replaced:

```
grep -rn "\\[CUSTOMISE:" src/
```

Run both before shipping. Treat the combined list as the canonical demo
inventory, not this markdown file, which may drift.
