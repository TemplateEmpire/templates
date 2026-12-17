# Sample content: Cortex

> **Everything below is sample content. Replace it with your own before publishing.**

Agent, model and integration names are invented. Replace them with the services you
really connect to, and follow their rules for using names and logos.

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/lib/site.ts` | Product `name`, `tagline`, `description`, `url`; `legal.company` + `legal.year`; every `contact.*` email + `contact.phone`; every `social.*` URL |
| `src/lib/site.ts` → `legalEntity` | Every `REPLACE WITH …` field, companyName, companyNumber, placeOfRegistration, registeredAddress, jurisdiction, vatNumber (when set), regulator / regulatorNumber (when a regulated profession) |
| `src/lib/site.ts` → `regions` | Switch off any region you do not serve (`uk`, `eu`, `us`) |
| `src/lib/site.ts` → `compliance` | Fill in `dmca.agentName/agentEmail/agentAddress` when adding UGC; flip `ccpa.doNotSell` / `ccpa.sensitivePII` if you sell or share PII for cross-context behavioural ads; set `modernSlaveryStatementUrl` if turnover ≥ £36M |
| `src/lib/site.ts` → `cookieConsent` | Flip `enabled: true` once you wire actual analytics; bump `version` on every policy change |
| `src/lib/tokens.ts` → `CORTEX_VISUAL_COLORS` / `BRAND` | Hex literals for contexts that cannot read CSS custom properties (Three.js / R3F materials + lights, raw WebGL). Regenerate from your accent hue. See CUSTOMIZATION.md. **Note:** `src/app/global-error.tsx` does *not* import these. It hardcodes its own inline hex and must be re-hued by hand |

## Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` (+ `src/components/sections/landing-content.tsx`) | Hero terminal commands, headline, feature copy, integration logos, pricing teaser, CTA |
| Features | `src/app/features/page.tsx` | Feature names, descriptions, badge labels |
| Use Cases | `src/app/use-cases/page.tsx` | Use-case narratives, persona copy |
| Integrations | `src/app/integrations/page.tsx` | Generic integration list: replace with the platforms you actually connect to |
| Enterprise | `src/app/enterprise/page.tsx` | Enterprise pitch, feature cards |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, feature comparison |
| Security | `src/app/security/page.tsx` | Security practices and disclosure email: describe only what you really do |
| Docs | `src/app/docs/page.tsx` | Documentation landing copy, section links |
| About | `src/app/about/page.tsx` | Company values, team members, timeline, mission |
| Contact | `src/app/contact/page.tsx` | Contact methods, office details, FAQ, form handler |
| Changelog | `src/app/changelog/page.tsx` | Product changelog entries |
| Status | `src/app/status/page.tsx` | Sample status board, uptime figures and incidents |
| SLA | `src/app/sla/page.tsx` | Sample service levels, including a 99.99% uptime figure. Replace with what you can commit to |
| Hero terminal | `src/components/sections/hero-terminal.tsx` | Demo CLI command/output sequence (`cortex deploy …`), fabricated; replace |
| Stats / testimonials | `src/components/sections/stats.tsx`, `testimonials.tsx` | Plan facts and invented customer quotes. Replace with real quotes you have permission to use |
| Agent orchestrator (live) | `src/components/sections/agent-orchestrator-live.tsx`, `src/components/dashboard/orchestrator-canvas.tsx` | DAG nodes, trace steps, stat tiles, approval-gate + token-meter sample data |

## Auth Pages

| Page | File | Demo Content |
|------|------|-------------|
| Login | `src/app/login/page.tsx` (+ `login-content.tsx`) | Trust signals, demo login button, form submission handler, SSO buttons (demo UI only) |
| Register | `src/app/register/page.tsx` (+ `register-content.tsx`) | Plan features, step labels, form submission handler |
| Forgot Password | `src/app/forgot-password/page.tsx` (+ `forgot-password-content.tsx`) | Security tips, email domain, form handler |
| Two-Factor | `src/app/two-factor/page.tsx` (+ `two-factor-content.tsx`) | OTP entry UI, copy: no auth wiring |

## Legal & Compliance Pages

The kit ships a structural scaffold only, fill in real values, choose which
regions apply to your audience, and **confirm wording with your own legal
counsel**. See `COMPLIANCE.md` for the full breakdown.

| Page | File | Demo Content |
|------|------|-------------|
| Privacy Policy | `src/app/privacy/page.tsx` | All sections; `LAST_UPDATED` date; references to `SITE_CONFIG.legalEntity.companyName` |
| Terms of Service | `src/app/terms/page.tsx` | All sections; `LAST_UPDATED` date; IP + Governing Law wire `legalEntity.companyName` + `jurisdiction` |
| Acceptable Use | `src/app/acceptable-use/page.tsx` | Usage-policy clauses, `LAST_UPDATED` |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie categories, retention, third-party processors, `LAST_UPDATED` |
| Accessibility | `src/app/accessibility/page.tsx` | `LAST_REVIEWED` date, known-limitations list, accessibility-contact email |
| DMCA | `src/app/dmca/page.tsx` | Designated-agent contact (from `SITE_CONFIG.compliance.dmca`); footer link gated on `regions.us` + agent set |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | GPC documentation, manual flow; footer link gated on `regions.us && compliance.ccpa.doNotSell` |

## Blog

| File | Demo Content |
|------|-------------|
| `src/app/blog/page.tsx` (+ `blog-content.tsx`) | Blog listing headline, description, post metadata |
| `src/app/blog/[slug]/page.tsx` (+ `blog-post-content.tsx`) | All blog post body content; dynamic route generates a page per demo slug |

## Dashboard

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/dashboard/page.tsx` (+ `metrics-row.tsx`, `agent-card.tsx`) | KPI stats, agent cards, activity feed |
| Analytics | `src/app/dashboard/analytics/page.tsx` (+ `analytics-content.tsx`) | Charts, usage metrics |
| Workflow | `src/app/dashboard/workflow/page.tsx` (+ `workflow-content.tsx`, `orchestrator-canvas.tsx`) | Visual DAG, node definitions |
| Trace | `src/app/dashboard/trace/page.tsx` (+ `trace-timeline.tsx`) | Execution-trace timeline, span data |
| Approvals | `src/app/dashboard/approvals/page.tsx` (+ `approval-item.tsx`) | Human-in-the-loop approval queue items |
| Context | `src/app/dashboard/context/page.tsx` (+ `context-viewer.tsx`) | Context-window inspector sample tokens |
| Knowledge Base | `src/app/dashboard/knowledge-base/page.tsx` (+ `knowledge-base-content.tsx`) | Document/source list |
| Models | `src/app/dashboard/models/page.tsx` (+ `models-content.tsx`) | Model catalogue, sample configs |
| Logs | `src/app/dashboard/logs/page.tsx` (+ `logs-content.tsx`) | Log stream entries |
| API Keys | `src/app/dashboard/api-keys/page.tsx` (+ `api-keys-content.tsx`) | Sample keys, scopes: replace with your real key UI |
| Billing | `src/app/dashboard/billing/page.tsx` (+ `billing-content.tsx`) | Invoice list, plan, usage |
| Team | `src/app/dashboard/team/page.tsx` (+ `team-content.tsx`) | Team members, roles, invitations |
| Settings | `src/app/dashboard/settings/page.tsx` (+ `settings-content.tsx`) | Tab labels, workspace configuration |
| Empty State | `src/app/dashboard/empty/page.tsx` (+ `empty-content.tsx`) | Empty-state reference page |

## Shared Mock Data

| File | Demo Content |
|------|-------------|
| `src/lib/mock-data.ts` | Placeholder agents, execution trace steps, approval-queue items, workflow DAG nodes/edges, blog posts, context-window files, and the integration trust-bar, consumed across the dashboard and marketing surfaces. Replace with your own data |
| `src/lib/mock-data-extended.ts` | Additional placeholder records that extend the datasets above |
| `src/lib/live-activity-data.ts` | Sample live-activity feed entries |

## Cookie Consent + Analytics

| File | Behaviour |
|------|-----------|
| `src/components/ui/cookie-consent.tsx` | Banner; renders only when `SITE_CONFIG.cookieConsent.enabled === true` |
| `src/components/analytics/analytics-scripts.tsx` | Consent-gated GA loader; reads `process.env.NEXT_PUBLIC_GA_ID` |

## How to Find Demo Content

The tables above are the authoritative inventory, work through them when
replacing content. Most files also carry an inline `DEMO_CONTENT` marker you
can grep for, but coverage is not exhaustive (some section/`*-content` files
and the shared data files use a `// DEMO_CONTENT` line comment rather than a
`/* DEMO_CONTENT` block, and a few carry no marker at all). To catch every
marked occurrence regardless of comment style, match on the bare token:

```bash
grep -rln "DEMO_CONTENT" src/
```

Treat the marker as a helper, not a guarantee: the tables above, not the
grep, are the complete list of demo content to replace before publishing.
