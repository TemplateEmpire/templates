# Demo Content: Replace Before Publishing

This template ships with deliberately-fictional sample content to demonstrate the design and layout. **All demo content must be replaced with your own before going live.**

Every file containing demo content starts with a `/* DEMO_CONTENT */` block header listing what specifically must be replaced. Use `git grep "DEMO_CONTENT"` to find them all.

## Legal & refund-risk policy

This kit follows two hard rules you should keep:

1. **No real company, person, or address names in shipped demo content.** Use genuinely invented placeholders, NOT names drawn from films, TV, games, or other fiction (those carry their own trademarks). Invented placeholders used throughout this kit:
   - Generic companies: `Demo Company A`, `Demo Company B`, `Demo Company C`
   - Team bio / about-page firms: `Demo Employer A` through `Demo Employer I`
   - Testimonial companies: `Demo Customer A` through `Demo Customer L`
   - Dashboard users and accounts: `Demo User A` through `Demo User E`, `demo.user.a@example.test` through `demo.user.e@example.test`, `demo.pending@example.test`
   - Dashboard model labels: `Demo Model A Large`, `Demo Model B Pro`, `Demo Model A Mini`, `Demo Model C Fast`, plus neutral comparison/chat labels such as `Provider A - Large`, `Provider B - Pro`, `Provider A - Mini`, and `Provider C - Fast`
   - Embedding / RAG labels: `Demo Embedding Model A`, `Demo Docs Provider`, `Demo Knowledge Base`, `Demo Chat Provider`, `Demo Issue Tracker`
   - Settings integrations: `Demo Chat Provider`, `Demo Source Control`, `Demo Automation Hub`, `Demo Knowledge Base`
   - Integration placeholders: `Demo AI Provider A` through `F`, `Demo Data Provider A` through `D`, `Demo Productivity Provider A` through `D`, `Demo Developer Provider A` through `D`, and `Demo Security Provider A` through `B`
   - Playground and agent placeholders: `Demo Workflow Agent`, `Demo Research Agent`, `Demo Support Agent`, `Demo Sales Agent`, `Demo MCP Provider A` through `C`, `Demo Search Provider`, `Demo RAG Provider`, neutral endpoint paths under `/v1/*`, and `.example.test` demo hostnames.
   - Brand-voice profiles: `Demo Marketing Voice`, `Demo Technical Docs Voice`, `Demo Customer Support Voice`; demo training-doc filenames follow the `demo-<topic>.<ext>` pattern.
   - If you add capital-raise or cap-table copy: use obvious placeholders such as `Fictional Backer A`, `Fictional Backer B`, `Fictional Backer C` until your real details are ready to publish.
   - Team-bio people: `Demo Founder A`, `Demo Founder B`, `Demo Leader C`, `Demo Leader D`, `Demo Leader E`, `Demo Leader F`
   - Testimonial people: `Demo Persona A` through `Demo Persona L`
2. **No hardcoded addresses, phone numbers, or legal-entity strings in legal pages.** Everything in `/privacy`, `/terms`, `/cookie-policy` comes from `SITE_CONFIG.legalEntity.*`, fill these in once and the legal pages update everywhere.

If you re-use the kit's existing demo text with your own brand, run the verification commands at the bottom of this file before publishing.

## What to change first

### 1. Brand identity (`src/lib/site-config.ts`)

Start here. This single file controls your brand name, tagline, metadata, contact emails, social links, API base URL, and legal entity details.

Required fields under `legalEntity`:

| Field | Description |
|---|---|
| `companyName` | Your registered entity name (e.g. "Example Technologies, LLC") |
| `companyNumber` | Your registered company / business number |
| `placeOfRegistration` | Registration text such as "Registered in England and Wales" |
| `registeredAddress` | Full postal address of your registered office |
| `jurisdiction` | State / country whose laws govern your ToS (e.g. "Delaware, USA") |
| `vatNumber` | VAT / tax registration number if applicable |

`companyName`, `registeredAddress`, and `jurisdiction` flow into the legal pages. `companyNumber`, `placeOfRegistration`, `registeredAddress`, and `vatNumber` flow into the footer disclosure automatically.

### 2. Marketing landing sections (`src/components/sections/`)

These files contain product-specific marketing copy, feature descriptions, and code examples:

| File | What to replace |
|------|----------------|
| `hero.tsx` | Headline, tagline, CTA text, streaming phrases |
| `features.tsx` | Feature names, descriptions, icons |
| `product-proof.tsx` | Product screenshots, editor content, metric claims |
| `how-it-works.tsx` | Step descriptions, visual content |
| `api-showcase.tsx` | API endpoints, code snippets, SDK references |
| `api-showcase-constants.ts` | SDK labels, streaming/support claims, voice tones, output formats |
| `statement.tsx` | Brand statement, team count, product positioning |
| `testimonials.tsx` | Customer quotes, names, titles, companies, avatars |
| `pricing.tsx` | Plan names, prices, feature lists |
| `faq.tsx` | Questions and answers |
| `cta-banner.tsx` | Call-to-action copy |

### 3. Docs hub (`src/app/docs/page.tsx`)

Sample documentation page with placeholder SDK install commands, code snippets, and guide links. Replace with your actual developer documentation.

### 4. Blog posts

| File | What to replace |
|------|----------------|
| `src/lib/blog-data.ts` | Post titles, categories, metadata |
| `src/app/blog/[slug]/page.tsx` | Full article content for all 7 posts |
| `src/app/blog/page.tsx` | Category filters (if you add/remove categories) |

### 5. About page (`src/app/about/page.tsx`)

Company story, mission statement, founding timeline, team member profiles. All fictional.

### 6. Legal pages

**Consult your legal team before publishing.** These pages contain sample text only:

| File | Content |
|------|---------|
| `src/app/terms/page.tsx` | Terms of service |
| `src/app/privacy/page.tsx` | Privacy policy |
| `src/app/security/page.tsx` | Security practices, compliance claims |
| `src/app/cookie-policy/page.tsx` | Cookie policy |

### 7. Dashboard demo content (`src/app/dashboard/`, `src/components/dashboard/`)

Chat messages, sample conversations, demo user profiles, mock API responses, usage metrics. All hardcoded for visual demonstration.

Files with their own `DEMO_CONTENT` headers listing specific replacement points:

| File | What to replace |
|---|---|
| `src/components/dashboard/chat-scripts.ts` | Scripted streaming replies triggered by exact phrases: "write me a product launch email" and "help me write a landing page headline". Replace `SCRIPTED_REPLIES` with real AI API calls, or add your own trigger phrases. Everything else returns `FALLBACK_REPLY`. |
| `src/app/dashboard/hooks/use-chat-orchestration.ts` | The hook that calls `chat-scripts.ts`. To connect a real AI backend, replace the `getScriptedReply` call here with a `fetch()` to your streaming API endpoint. |
| `src/components/dashboard/prompt-builder-data.ts` | `MODELS`, `EXAMPLE_OUTPUT`, `PROMPT_HISTORY` placeholder entries |
| `src/components/dashboard/model-comparison-data.ts` | Neutral `Provider A/B/C` model labels + illustrative performance placeholders. Replace with real providers only after confirming your deployment and brand-usage rights |
| `src/components/dashboard/api-keys-data.ts` | Demo API keys (prefix `tmpl_aria_`). Replace with real keys issued from your backend |
| `src/components/dashboard/brand-voice-data.ts` | `VOICE_PROFILES` (Demo Marketing/Technical Docs/Customer Support Voice), tone slider seed values, sample training-doc filenames (`demo-*.md/.docx/.html`), sample output text. The sample-output strings reference the profile name verbatim. Update both together. |
| `src/components/dashboard/team-data.ts`, `settings-data.ts`, `rag-data.ts`, `usage-data.ts`, `playground-data.ts`, `agents-data.ts` | Mock user data, integration names, usage metrics, sample chat messages |
| `src/lib/live-activity-data.ts` | `LIVE_ACTIVITY_EVENTS` feed for the LiveActivityRail (workspace activity, model switches, usage alerts). Scrub provider labels: keep neutral `Provider A/B/C` placeholders, no real AI-vendor names, and swap in real workspace data before publishing |

### 8. Community page (`src/app/community/page.tsx`)

Channel links, member counts, project showcases. Replace with your own community resources.

### 9. Other pages

| File | What to replace |
|------|----------------|
| `src/app/careers/page.tsx` | Job listings, perks, company culture |
| `src/app/contact/page.tsx` | Contact methods, office address |
| `src/app/changelog/page.tsx` | Release history entries |
| `src/app/status/page.tsx` | Service names, uptime data |
| `src/app/integrations/page.tsx` | Integration list, categories |
| `src/app/api-reference/page.tsx` | API endpoints, request/response examples |

---

## Quick verification

After replacing content, search the codebase for leftover demo references:

```bash
# Find remaining "Aria" brand mentions
grep -rn "Aria\|aria\.ai\|@aria" src/ --include="*.tsx" --include="*.ts" | grep -v node_modules | grep -v site-config

# Find demo email addresses
grep -rn "@aria\.\|@example\.\|@your" src/ --include="*.tsx" --include="*.ts"
```

These commands catch leftover brand references, but they do not prove all demo content has been replaced. Review each page listed above manually before going live, some demo copy (metrics, claims, testimonials) is not brand-named and won't appear in a grep.
