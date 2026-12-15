# Demo Content Inventory: ShieldOps Cybersecurity

> **Every item below must be replaced with your own content before publishing.**

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/config/site.ts` | Product name, tagline, description, domain, contact emails, social links, legal entity details, SEO/OG metadata |

## Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` | Headline, tagline, description |
| About | `src/app/about/page.tsx` | Company mission, team members, milestones timeline, stats, values |
| Careers | `src/app/careers/page.tsx` | Open roles, perks, benefits, office locations, culture copy |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, feature lists, comparison table |
| Blog | `src/app/blog/page.tsx` | Featured post, article cards, categories, author names |
| Contact | `src/app/contact/page.tsx` | Contact form subjects, office addresses, phone numbers, FAQ |
| Docs | `src/app/docs/page.tsx` | Documentation sections, guide links, popular articles, SDK names |

## Legal Pages

| Page | File | Demo Content |
|------|------|-------------|
| Terms | `src/app/terms/page.tsx` | All legal sections -- acceptance, accounts, usage, billing, IP, liability |
| Privacy | `src/app/privacy/page.tsx` | All privacy sections -- collection, use, sharing, retention, rights |
| Security | `src/app/security/page.tsx` | Security practices, certifications, infrastructure, disclosure policy |
| GDPR | `src/app/gdpr/page.tsx` | Controller/processor roles, legal bases, data subject rights, DPO contact |

## Dashboard Pages

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/dashboard/page.tsx` | KPI stats, threat histogram, severity donut, MITRE tactics, recent alerts |
| Threat Feed | `src/app/dashboard/threat-feed/page.tsx` | Live threat stream simulation, threat actors, CVEs, IOCs |
| SIEM | `src/app/dashboard/siem/page.tsx` | Correlated security events, event IDs, correlation rules, IOC counts, sample users/hostnames/IPs, capability-labelled sources (no named vendors) |
| Playbooks | `src/app/dashboard/playbooks/page.tsx` | SOAR playbook definitions, run counts, success rates, step counts, author teams |
| Endpoints | `src/app/dashboard/endpoints/page.tsx` | EDR endpoint inventory: fictional hostnames, users, IP addresses, OS types, agent/isolation status |
| Empty | `src/app/dashboard/empty/page.tsx` | Empty-state illustration copy (no operational data, zero-state demo surface) |
| Triage | `src/app/dashboard/triage/page.tsx` | Kanban alert cards, severity levels, alert titles |
| Vulnerabilities | `src/app/dashboard/vulnerabilities/page.tsx` | CVE entries, CVSS scores, affected assets, remediation status |
| Compliance | `src/app/dashboard/compliance/page.tsx` | SOC2/ISO control checklist, pass/fail status, evidence counts |
| Access | `src/app/dashboard/access/page.tsx` | Team members, roles, emails, API keys, last-active dates |
| Audit Logs | `src/app/dashboard/audit-logs/page.tsx` | Log entries, user names, actions, timestamps, IP addresses |
| Settings | `src/app/dashboard/settings/page.tsx` | Profile fields, notification preferences, integration toggles |

## Shared Data Files

| File | Demo Content |
|------|-------------|
| `src/app/dashboard/_components/dashboard-data.ts` | KPI sparklines, alert list, histogram bars, MITRE data, severity donut, risk heatmap, threat origins |

## Section Components

| File | Demo Content |
|------|-------------|
| `src/components/sections/hero.tsx` | Hero headline; four stat cards; trust-bar heading and company names; CTA copy |
| `src/components/sections/compliance-badges.tsx` | Certification names, badge descriptions |
| `src/components/sections/pricing-teaser.tsx` | Plan names, prices, feature highlights |
| `src/components/sections/threat-preview.tsx` | Bullet metrics, terminal-mock threat rows |
| `src/components/sections/cta-section.tsx` | Homepage CTA copy |
| `src/components/sections/features-grid.tsx` | Feature card descriptions (genericised: no fabricated metrics) |
| `src/components/sections/blog-article-data.ts` | Seven long-form blog articles with illustrative metrics + author bylines |
| `src/components/sections/testimonials.tsx` | Three fictional customer quotes (persona pool: Marcus Chen / Priya Nair / James Okafor with CipherNet / VaultCore / IntelFortress companies). |
| `src/components/sections/dashboard-tease.tsx` | Three homepage dashboard preview panes (Overview / Threat Feed / Compliance). All figures are samples. |
| `src/app/about/about-stats.tsx` | Four animated count-up stats (customers / countries / events / team). |

## Product Pages (per-vertical stat blocks + feature descriptions)

| File | Demo Content |
|------|-------------|
| `src/app/product/threat-intel/page.tsx` | Headline stat block + feature descriptions (genericised) |
| `src/app/product/siem/page.tsx` | Same pattern: feature descriptions genericised (no `200+ connectors` / `2,000+ rules` / `50+ dashboards`) |
| `src/app/product/edr/page.tsx` | Same pattern |
| `src/app/product/soar/page.tsx` | Same pattern: feature titles also genericised (`Broad Integration Library` not `300+ Integrations`) |
| `src/app/product/compliance/page.tsx` | Same pattern: `0 Surprises at audit` future-outcome stat replaced with capability statement |

## Auth Pages

| File | Demo Content |
|------|-------------|
| `src/app/login/page.tsx` | SSO buttons use generic `OIDC SSO` / `SAML SSO` (not real provider names); `99.9% uptime` claim (replace with your own commitment); fictional `Sarah Reed · Acme Security Corp` testimonial, replace before publishing |
| `src/app/register/page.tsx` | 2FA option descriptions use generic standards (`TOTP / RFC 6238`, `FIDO2 / WebAuthn`). No named vendors |
| `src/app/two-factor/page.tsx`, `src/app/forgot-password/page.tsx` | Demo UI only: no real auth |

## Layout / Cross-page Surfaces

| File | Demo Content |
|------|-------------|
| `src/components/layout/site-footer.tsx` | Footer brand blurb (renders `SITE_CONFIG.description` on every page) |
| `src/app/blog/page.tsx` | Blog index FEATURED + POSTS excerpts (must stay in sync with `blog-article-data.ts`) |
| `src/app/blog/[slug]/page.tsx` | Blog article footer CTA |

## Demo mode

Set `NEXT_PUBLIC_DEMO_MODE=true` while you evaluate the kit. It shows dashboard
shortcuts and adds `noindex`. Leave it unset in production. The sample content
below is shown either way, so replace it before you publish.

## How to Find Demo Content

Search for this comment pattern across the codebase:

```
/* ── DEMO CONTENT
```

Every file containing demo content is marked with this header comment.
