# Demo Content Inventory: PulseCare HealthTech

> **Every item below must be replaced with your own content before publishing.**

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/config/site.ts` | Product name, URL, tagline, email addresses, legal entity details, compliance flags |

## Marketing Pages

> **Note:** `src/app/page.tsx` is only a 21-line layout shell. It imports
> `SiteHeader`, `HeroSection`, `BelowFoldSections`, and `SiteFooter`. The
> actual landing-page copy (headline, tagline, bento features, CTA) lives in
> the marketing components below, not in `page.tsx`.

| Page / surface | File | Demo Content |
|------|------|-------------|
| Hero | `src/components/marketing/hero-section.tsx` | Headline, sub-head, fabricated metric ("2,400+ care teams"), CTA text |
| Bento hero | `src/components/sections/bento-hero.tsx` | Feature tiles + fabricated metrics (no-show reduction, uptime SLA, response times) |
| How it works | `src/components/marketing/how-it-works.tsx` | Step copy |
| Clinical insights | `src/components/marketing/clinical-insights.tsx` | Section copy + illustrative vitals |
| Dashboard tease | `src/components/marketing/dashboard-tease.tsx` | Product-surface tile titles / descriptions |
| Testimonials | `src/components/marketing/testimonials-section.tsx` | Fictional quotes, names, fabricated stats |
| Pricing section | `src/components/marketing/pricing-section.tsx` | Plan names, prices, feature lists |
| Trust badges | `src/components/marketing/trust-badges.tsx` | Uptime / compliance claim copy |
| CTA banner | `src/components/marketing/cta-banner.tsx` | CTA headline and button text |
| About | `src/app/about/page.tsx` | Company values, team members, timeline, mission statement |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, features |
| Blog | `src/app/blog/page.tsx` | Blog listing headline and description |
| Blog posts | `src/app/blog/[slug]/page.tsx` | All blog post body content |
| Blog data | `src/lib/mock-data-blog-posts.ts` | All blog post metadata (titles, excerpts, categories, dates, bodies) |

## Feature / Solutions Pages

| Page | File | Demo Content |
|------|------|-------------|
| PHI Security | `src/app/features/phi-security/page.tsx` | HIPAA/SOC 2 badge text, certifications, attestation dates |
| Solutions: Hospitals | `src/app/solutions/hospitals/page.tsx` | Stats, integration mentions (Epic/Cerner references) |

## Auth Pages

| Page | File | Demo Content |
|------|------|-------------|
| Provider Login | `src/app/login/page.tsx` | Trust signals, stats, compliance badge text |
| Patient Portal Login | `src/app/portal/login/page.tsx` | Trust signals, security text |

## Legal Pages

| Page | File | Demo Content |
|------|------|-------------|
| Terms | `src/app/terms/page.tsx` | All legal sections: acceptance, accounts, usage, billing, IP, liability |
| Privacy | `src/app/privacy/page.tsx` | All privacy sections: collection, use, sharing, security, GDPR rights, CCPA rights |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie names, descriptions, analytics provider |
| HIPAA Notice | `src/app/hipaa/page.tsx` | PHI handling, covered entity details, officer contact |
| Accessibility | `src/app/accessibility/page.tsx` | Conformance level, contact for a11y issues |
| DMCA | `src/app/dmca/page.tsx` | Designated agent name, address, email |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | CCPA/CPRA wording, contact email |
| Security | `src/app/security/page.tsx` | Security practices, certifications, disclosure email |

## Dashboard Pages

| Page | File | Demo Content |
|------|------|-------------|
| Health Metrics | `src/app/dashboard/health-metrics/page.tsx` | All metric values, patient vitals, chart data |
| Scheduling | `src/app/dashboard/scheduling/page.tsx` | Appointment data, provider names, time slots |
| Settings | `src/app/dashboard/settings/page.tsx` | Profile data, EHR integration settings |
| Messaging | `src/app/dashboard/messaging/page.tsx` | Message threads, patient/provider names |

## Patient Portal Pages

| Page | File | Demo Content |
|------|------|-------------|
| Messages | `src/app/portal/messages/page.tsx` | Patient-provider conversations, pharmacy names |
| Medications | `src/app/portal/medications/page.tsx` | Medication names, dosage, prescribing providers |
| Intake Forms | `src/app/portal/intake-forms/page.tsx` | Form questions, patient data |
| Settings | `src/app/portal/settings/page.tsx` | Patient profile data, notification preferences |

## Shared Data Files

| File | Demo Content |
|------|-------------|
| `src/lib/mock-data.ts` | Shared types + appointments and core fixtures |
| `src/lib/mock-data-patients.ts` | Patient profiles (names, MRNs, contact, clinical data) |
| `src/lib/mock-data-phi-patients.ts` | PHI patient records for the PHI-masking demo |
| `src/lib/mock-data-labs.ts` | Lab-result fixtures |
| `src/lib/mock-data-timeline.ts` | Clinical timeline events (visits, labs, meds, vitals) |
| `src/lib/mock-data-blog-posts.ts` | Blog post metadata and bodies |

## How to Find Demo Content

Search for this comment pattern across the codebase:

```
/* DEMO_CONTENT
```

Every file containing demo content is marked with this header comment.
