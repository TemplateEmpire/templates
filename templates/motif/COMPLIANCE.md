# Compliance: Motif (Agency Portfolio)

> **Note:** Motif is a digital-practice / agency-portfolio
> kit. The scaffolding below covers the standard UK/EU/US baselines
> plus a few agency-specific considerations:
> - **Client testimonials / logo strip**: the kit ships fictional
>   placeholder testimonials and client names. If you replace them with
>   real ones you must take "reasonable steps" to verify each reviewer
>   is genuine (UK DMCC Act 2025). Always seek written sign-off before
>   publishing a real client logo or quote.
> - **Case studies referencing real campaigns**: confirm with the
>   client (and their legal team) that you are licensed to publish the
>   work, the client name, the imagery, and any third-party brand marks
>   in the stills/film. NDA or master-services-agreement clauses often
>   gate this.
> - **Stock / commissioned imagery**: agencies aggregate a lot of
>   third-party visual assets in case-study reels. Track the licence
>   provenance of every asset under `/work/`. The kit ships zero real
>   imagery; the placeholder gradients are licence-free.
> - **Most agencies don't sell PII** for cross-context behavioural
>   ads, so `compliance.ccpa.doNotSell` defaults to `false`. Verify with
>   your own counsel. If you run a marketing-attribution stack that
>   shares visitor data with your DSP, you may need to flip it on.
> - Confirm wording with your own legal counsel before publishing.

This kit ships **structural scaffolding** for the most common UK, EU, and
US regulatory baselines so that you can fill in real values and ship a
broadly compliant site without re-engineering the legal layer.

> **You are the compliant party, not the kit author.**
> The kit is source code that you host yourself. Your obligations
> under UK GDPR, EU GDPR, CCPA / CPRA, ADA, DMCA, Companies Act, DMCC,
> ePrivacy, etc. attach to *your* hosted site. The kit cannot give legal
> advice. Confirm wording with your own legal counsel before publishing.

---

## At a glance: what this kit ships

| Concern | Files / config | You must |
|---|---|---|
| Accessibility statement | `/accessibility/` route, footer link | Update `LAST_REVIEWED` date + `KNOWN_LIMITATIONS` after each audit |
| WCAG 2.2 AA / WCAG 2.1 AA | every component, design tokens, focus traps, reduced-motion | Run your own audit; meet your procurement obligations |
| Cookie consent banner | `src/components/ui/cookie-consent.tsx`, `SITE.cookieConsent` | Flip `enabled: true` when wiring analytics; gate scripts on `getConsent()` |
| Global Privacy Control (GPC) | Auto-honoured by the cookie-consent component | Verify your analytics SDK respects `getConsent()` |
| Footer registered-entity block | `src/components/layout/footer.tsx`, `SITE.legalEntity` | Replace every `REPLACE WITH ...` placeholder |
| `/privacy/` template | `src/app/privacy/page.tsx` with full UK / EU / US-state rights enumerations + DNT + GPC | Rewrite with your actual data flows; pass through legal counsel |
| `/terms/` template | `src/app/terms/page.tsx` | Same: confirm with legal counsel |
| `/cookie-policy/` template | `src/app/cookie-policy/page.tsx` | Update cookie list once you wire real cookies |
| `/dmca/` page | DMCA designated agent disclosure (US) | Register agent with US Copyright Office, fill `SITE.compliance.dmca` |
| `/do-not-sell/` page | CCPA / CPRA opt-out (US) | Toggle `SITE.compliance.ccpa.doNotSell` to surface the footer link; build the actual server-side opt-out flow |
| Region toggles | `SITE.regions.{uk,eu,us}` drives footer link visibility | Switch off any region you don't actually serve |
| Modern Slavery Statement | Footer link rendered when `compliance.modernSlaveryStatementUrl` is set | Publish your statement (mandatory if turnover ≥ £36M) |
| Professional regulator disclosure | Footer renders `regulator` + `regulatorNumber` when set | Fill in if you are in a regulated profession |

---

## Region matrix: what applies where

```ts
SITE.regions = {
  uk: true,  // Show UK-specific footer items
  eu: true,  // Show EU-specific items (privacy, AI Act language)
  us: true,  // Show US state-privacy + DMCA links
};
```

Set the regions you actually serve. Some examples:
- **UK-only studio**: `{ uk: true, eu: false, us: false }`, shows Modern Slavery link (when set), hides US "Do Not Sell" footer link.
- **US-first creative**: `{ uk: false, eu: false, us: true }`, surfaces Do Not Sell + DMCA, hides UK Companies Act layout (still renders entity block but you'd customise).
- **Global**: `{ uk: true, eu: true, us: true }`, all the things.

---

## UK: what you need

### Companies Act 2006 §82 (footer disclosures)
- Registered company name → `SITE.legalEntity.companyName`
- Company registration number → `legalEntity.companyNumber`
- Place of registration ("Registered in England and Wales") → `legalEntity.placeOfRegistration`
- Registered office address → `legalEntity.registeredAddress`
- VAT number (if registered) → `legalEntity.vatNumber`
- Direct contact email → `SITE.contact.email`
- Regulator + membership number (regulated professions only) → `legalEntity.regulator` / `regulatorNumber`

### UK GDPR + Data (Use and Access) Act 2025
- Privacy policy listing the eight rights (access, rectification, erasure, restriction, portability, objection, lodge a complaint, automated decision-making), already in the `/privacy/` template
- Lawful basis for processing each category of personal data (you add this)
- Cookie consent banner with `Reject all` at parity with `Accept all` ✓ scaffolded
- DUAA 2025 relaxation: UK-only sites with strictly-statistical analytics may now omit the cookie banner; advertising/tracking still needs consent. Toggle accordingly.
- GPC honoured automatically ✓

### DMCC Act 2025: relevant to agencies
- Fake review verification: kit ships fictional placeholder testimonials. If you replace with real reviews you must take "reasonable steps" to verify each reviewer used your service. Posting or paying for fake testimonials is a criminal offence.
- Drip pricing: total fee + mandatory charges visible upfront, audit your `/services/` and proposal pages.
- Subscription traps (retainer auto-renewal): one-click online cancel + reminder before renewal. **Backend concern** if you bill via card-on-file.

### Modern Slavery Act 2015 §54
- Mandatory only if turnover ≥ £36M
- Set `compliance.modernSlaveryStatementUrl` to the published statement; footer link renders automatically

---

## EU: what you need

### EU GDPR
- Same eight rights as UK GDPR, already in `/privacy/` template
- Lawful basis under Art 6 (you add this)
- DPO contact (if appointed) (add to `/privacy/`)
- SCCs / adequacy decision references for international transfers (you add this)

### EU Accessibility Act (EAA, 28 June 2025)
- WCAG 2.2 AA targeted ✓ kit-wide
- `/accessibility/` statement page ✓ scaffolded
- Update `LAST_REVIEWED` annually after re-audit

### ePrivacy Directive
- Cookie consent before non-essential scripts ✓ scaffolded
- Reject-All at parity with Accept-All ✓ enforced by component

### EU AI Act (Regulation 2024/1689): agencies producing AI-generated work
- If your studio produces AI-generated imagery/video/copy, mark synthetic media (Art 50) (you add this) disclosure on case-study reels that include AI-generated frames.
- The kit itself runs no generative AI surfaces, so no AI-disclosure label is shipped.

---

## US: what you need

### State Privacy Laws (CCPA / CPRA + 19 others as of April 2026)
- Privacy notice listing the right to know, delete, correct, opt-out of sale/sharing, limit sensitive PI use, and non-discrimination ✓ in `/privacy/` template
- "Do Not Sell or Share My Personal Information" footer link → toggle `compliance.ccpa.doNotSell = true` (only if you actually sell or share PII for cross-context behavioural ads)
- "Limit Use of My Sensitive Personal Information" footer link → toggle `compliance.ccpa.sensitivePII = true` (only if you collect sensitive PII)
- Verifiable opt-out flow within 15 business days (CPRA) / 45 days (CCPA), **backend concern**
- Honour Global Privacy Control browser signal ✓ done in cookie-consent component

### ADA Title III + DOJ April 2026 deadline
- WCAG 2.1 AA is the US legal benchmark; WCAG 2.2 AA (which the kit targets) is a strict superset and satisfies it
- `/accessibility/` statement reflects this dual standard

### DMCA (17 USC §512)
- Designated Copyright Agent → `compliance.dmca.{agentName, agentEmail, agentAddress}`
- `/dmca/` page renders the agent contact + notice procedure ✓ scaffolded
- **Register your agent with the US Copyright Office** (annual renewal, $6) before publishing user-uploaded content (e.g. a community / submissions page)
- Footer link auto-renders once `agentName` is set to a non-placeholder value
- Agencies that publish only their own (or licensed) work generally don't need this, confirm with counsel

### CalOPPA: Do Not Track signal disclosure
- Privacy policy must state how you respond to DNT ✓ section 8 in `/privacy/` template

---

## What you must do before publishing: short version

1. Fill `SITE.legalEntity` with your real registered details.
2. Set `SITE.regions` to the regions you actually serve.
3. If you sell/share PII for cross-context advertising, set `compliance.ccpa.doNotSell = true`.
4. If you publish user-uploaded content, register a DMCA agent with the US Copyright Office, fill `compliance.dmca.*`, and the footer link auto-appears.
5. Update `LAST_REVIEWED` and `KNOWN_LIMITATIONS` in `src/app/accessibility/page.tsx`.
6. Pass `/privacy/`, `/terms/`, `/cookie-policy/`, `/dmca/`, `/do-not-sell/` through your own legal counsel.
7. When you wire analytics or marketing scripts, set `cookieConsent.enabled = true` and gate every script tag on `getConsent()`.
8. Confirm written sign-off from every real client whose name, logo, quote, or imagery appears under `/work/` or in case studies.
9. Track licence provenance for every third-party asset (stock, music, fonts, footage) you embed in case-study films.
10. Audit your `/services/` and proposal flow for "drip pricing", total fees + mandatory charges must be visible upfront.

---

## What is NOT covered (full-stack concerns)

- Data subject access / portability flows, requires a real backend + account data
- Right-to-erasure / consent withdrawal automation, backend concern
- UGC moderation pipelines: kit ships no UGC
- Subscription cancellation flows: backend concern (DMCC §29 requires one-click online cancel)
- Sales tax calculation / Nexus, checkout / backend concern
- PCI DSS: payment processor concern
- Sub-processor list maintenance (specific to your business)
- Real-time content moderation (UK Online Safety Act), kit ships no UGC

---

## Related

- `DEMO_CONTENT.md`: placeholder-replacement checklist (brand, copy, images).
