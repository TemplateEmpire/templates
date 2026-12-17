# Customisation

Every brand setting lives in one file: `src/lib/site-config.ts`. Edit it to replace the demo branding with your own. Everything else - colours, fonts, layout - is standard Next.js + Tailwind.

## 1. Brand (single-file rebrand)

Open [`src/lib/site-config.ts`](src/lib/site-config.ts) and replace the values:

```ts
export const SITE_CONFIG = {
  productName: 'YourProduct',
  productTagline: 'The short pitch',     // or '' to hide
  companyName: 'YourCompany Ltd',
  legalEffectiveDate: '2026-06-01',
  contact: {
    support: 'support@yourproduct.com',
    privacy: 'privacy@yourproduct.com',
    legal:   'legal@yourproduct.com',
    security:'security@yourproduct.com',
  },
  urls: {
    home:      'https://yourproduct.com',
    docs:      '/docs',
    changelog: '/changelog',
    support:   'mailto:support@yourproduct.com',
  },
};
```

All of these propagate automatically to:

- Auth pages (`src/app/(auth)/layout.tsx`)
- Legal pages (`src/app/(marketing)/privacy/page.tsx`, `src/app/(marketing)/terms/page.tsx`)
- Email templates (`src/lib/email/`)
- Metadata / `<title>` tags

## 2. Colours & accent hue

The accent hue is a single OKLCH value. Change it in `src/app/globals.css`:

```css
:root {
  --accent: oklch(0.72 0.18 60);  /* hue 60 = amber. Change the last number. */
}
```

Hue reference:
- 0-20 = red/coral
- 30-50 = orange/amber
- 60-90 = yellow/olive
- 100-160 = green
- 180-220 = cyan/blue
- 240-280 = indigo/violet
- 290-340 = magenta/rose

## 3. Fonts

Display font (headings) is set in `src/app/layout.tsx` via `next/font`. Replace with any Google Font:

```ts
import { Manrope } from 'next/font/google';  // or: Instrument_Serif, Geist, etc.
```

Update `--font-display-family` in `src/app/globals.css` if you change the display font variable.

## 4. Logo

Replace `src/app/icon.svg` (favicon) and `public/logo.svg` (header logo). The header reads `public/logo.svg` directly - no code change needed if the filename stays the same.

## 5. Legal pages

`src/app/(marketing)/privacy/page.tsx` and `src/app/(marketing)/terms/page.tsx` are marked `/* DEMO_CONTENT */` at the top. Review and replace with your own legal text. Both pages read company name + contact emails from `site-config.ts`, so you do NOT need to replace those strings - just the body copy.

> **Important:** These pages are placeholder content. Have a lawyer review before shipping publicly.

## 6. Demo content

Files marked `/* DEMO_CONTENT */` contain demo data that should be replaced before shipping:

- `src/app/page.tsx` - homepage marketplace-discovery demo surface
- `src/components/landing/faq.tsx`, `pricing-table.tsx`, `cta-banner.tsx` - pricing/support marketing sections
- `src/lib/marketing-content.ts` - pricing, FAQ, and CTA placeholder copy
- `src/lib/db/seed.ts` - demo users, sellers, listings, orders, and payout data

Grep for `DEMO_CONTENT` to find them all:

```bash
grep -r "DEMO_CONTENT" src/
```

## 7. Routes

Public (marketing) routes are under `src/app/(marketing)/`. Authenticated routes are under `src/app/(dashboard)/`. Auth routes (login/register) are under `src/app/(auth)/`.

To remove a route, delete its folder. Next.js App Router will drop it from the build automatically.

## 8. Email templates

Email templates live in `src/lib/email/`. They use string templates with `{{variable}}` placeholders. Company name and product name read from `SITE_CONFIG` so no per-template edits are needed.

Transactional email is sent via Nodemailer (SMTP). Configure `SMTP_*` in `.env` to enable. Without SMTP, emails log to console in dev - useful for testing.

## 9. SEO metadata

Base metadata is in `src/app/layout.tsx`. Per-page metadata is in each page's `export const metadata`. All pages use `SITE_CONFIG.productName` in the title, so updating the config propagates everywhere.

## 10. Footer links

Footer links live in `src/components/landing/footer.tsx`. They point at real internal routes by default; replace or extend them with your own `/docs`, `/changelog`, `/support`, social, or external URLs. Use `SITE_CONFIG.urls.*` where you want the config to drive them.

## 11. Dashboard widgets

Seller command-centre widgets live in `src/app/(dashboard)/dashboard/page.tsx` and `src/components/marketplace/`. Domain APIs live under `src/app/api/marketplace/`; marketplace metrics should combine inventory, orders, local payout reconciliation, and seller context rather than inherited SaaS summary endpoints.

## 12. Prices, payments and payouts

Product prices and seller commission live in the marketplace code, not in
Stripe, so you do not need Stripe Price IDs:

1. Product prices and orders: `src/services/marketplace.service.ts`
2. Seller commission and payout records: the `marketplace_sellers` and `marketplace_commissions` tables
3. Stripe Connect calls: `src/services/stripe-connect.service.ts`
4. Checkout: `src/app/api/marketplace/checkout/route.ts`
5. Card form: `src/components/marketplace/card-payment.tsx`

Set `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY` and `STRIPE_WEBHOOK_SECRET`,
then send platform and Connect events to `/api/webhooks/stripe`.

### Taking the card payment

When a shopper places an order, checkout creates a Stripe payment for the
order total, with the marketplace's commission set as the application fee. The
cart then shows Stripe's
[Payment Element](https://docs.stripe.com/payments/payment-element), which
takes the card in Stripe's own frame, so card numbers never reach your server.
Once the payment goes through, the `payment_intent.succeeded` webhook marks the
order as paid. Payment methods that send the shopper to their bank return them
to `/marketplace`, which shows the result.

The form appears only when `STRIPE_SECRET_KEY` and `STRIPE_PUBLISHABLE_KEY` are
both set. Without them, checkout records the order with a stand-in payment and
tells the shopper that no payment was taken.

To match the form to your brand, change the `appearance` option in
`card-payment.tsx`. Stripe's
[appearance guide](https://docs.stripe.com/elements/appearance-api) lists what
you can set. The site's content security policy in `src/proxy.ts` already
allows Stripe's script and frames.

### Paying sellers

"Mark unpaid sales as paid" on the payouts page records a payout against the
seller's unpaid commission rows. It does not move money. Connect your own
Stripe payouts or accounting process before you launch.

## Checklist before shipping publicly

- [ ] Updated `src/lib/site-config.ts` with your real brand and contact emails
- [ ] Replaced legal pages (privacy + terms) with lawyer-reviewed copy
- [ ] Replaced homepage, pricing, FAQ, and CTA demo copy
- [ ] Replaced logo + favicon
- [ ] Generated production `JWT_SECRET` and `OAUTH_STATE_SECRET`
- [ ] Configured SMTP for transactional email
- [ ] Set up Stripe Connect keys + `/api/webhooks/stripe` endpoint
- [ ] Ran pre-flight checks: `pnpm type-check && pnpm lint && pnpm audit:prod` (all green)
- [ ] Replaced your `SEED_PASSWORD` (if DEMO_MODE=true on public deployment)
