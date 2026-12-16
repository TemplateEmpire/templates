# Demo Content Inventory: SpendArc

> **Every item below must be replaced with your own content before publishing.**

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/config/site.ts` | Product name, URL, metadata, contact emails, legal entity details, social links, compliance flags |

## Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` | Hero headline, tagline, trust badges, feature copy, testimonials |
| About | `src/app/about/page.tsx` | Company mission, team members, timeline |
| Contact | `src/app/contact/page.tsx` | Contact methods, office address, form handler |
| Pricing | `src/app/pricing/page.tsx` | Plan names, prices, features |
| Docs | `src/app/docs/page.tsx` | Article titles. The links are placeholders (`#`): point them at your own documentation |
| Blog | `src/app/blog/page.tsx` | Article listing headline |

## Auth / Onboarding Pages

| Page | File | Demo Content |
|------|------|-------------|
| Login | `src/app/login/page.tsx` | Trust signals, form submission handler |
| Register | `src/app/register/page.tsx` | Plan features, form submission handler |
| KYB Wizard | `src/app/kyb/page.tsx` | Step labels, form submission handler |
| Forgot Password | `src/app/forgot-password/page.tsx` | Email domain, form handler |

## Dashboard Pages

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/dashboard/page.tsx` | KPI values (via `analytics-data.ts`) |
| Ledger | `src/app/dashboard/ledger/page.tsx` | Transaction rows (via `finance-data.ts`) |
| Cards | `src/app/dashboard/cards/page.tsx` | Virtual card data (via `finance-data.ts`) |
| Expenses | `src/app/dashboard/expenses/page.tsx` | Expense rows (via `finance-data.ts`) |
| Invoices | `src/app/dashboard/invoices/page.tsx` | Invoice rows (via `finance-data.ts`) |
| Analytics | `src/app/dashboard/analytics/page.tsx` | Chart data (via `analytics-data.ts`) |
| Settings | `src/app/dashboard/settings/page.tsx` | Profile data, team members, API key prefix |

## Legal Pages

| Page | File | Demo Content |
|------|------|-------------|
| Terms | `src/app/terms/page.tsx` | All legal sections |
| Privacy | `src/app/privacy/page.tsx` | All privacy sections, GDPR rights |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie names, analytics provider |
| Accessibility | `src/app/accessibility/page.tsx` | Contact details |
| Security | `src/app/security/page.tsx` | Security practices, disclosure email |
| DMCA | `src/app/dmca/page.tsx` | Designated agent name, address |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | Opt-out mechanism |
| Compliance | `src/app/compliance/page.tsx` | Regulatory details |

## Blog

| File | Demo Content |
|------|-------------|
| `src/lib/finance-data.ts`: `BLOG_POSTS` | All blog post metadata (titles, excerpts, categories, dates, author names) |
| `src/app/blog/[slug]/page.tsx` | All blog post body content |

## Shared Data Files

| File | Demo Content |
|------|-------------|
| `src/lib/finance-data.ts` | Transactions, cards, expenses, invoices, blog posts |
| `src/components/dashboard/analytics-data.ts` | Monthly spend, allocation, top vendors, team spend |
| `src/app/dashboard/settings/settings-data.ts` | User profile, team members |
| `src/components/marketing/social-proof-data.ts` | Company names, brand colors for the ticker |
| `src/components/marketing/testimonials-section.tsx` | Testimonial quotes, author names, roles, companies |

## How to Find Demo Content

Search for this comment pattern across the codebase:

```
/* DEMO_CONTENT
```

or

```
// DEMO_CONTENT
```

Every file containing demo content is marked with this header comment.
