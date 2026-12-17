# Sample content: Noir

> **Everything below is sample content. Replace it with your own before publishing.**

Products, collections and stories are fictional. The payment methods named in
`src/app/terms/page.tsx` are examples: list the ones you accept.

## Site Configuration

| File | Content to Replace |
|------|--------------------|
| `src/lib/site.ts` | `name`, `tagline`, `description`, `url`, every `contact.*` email, every `social.*` URL, `NAV_LINKS` labels |
| `src/lib/site.ts` → `legalEntity` | Every `REPLACE WITH …` field, companyName, companyNumber, placeOfRegistration, registeredAddress, jurisdiction, vatNumber (when set), regulator (when a regulated profession) |
| `src/lib/site.ts` → `regions` | Switch off any region you do not serve (`uk`, `eu`, `us`) |
| `src/lib/site.ts` → `compliance` | Fill in `dmca.*` when adding UGC; flip `ccpa.doNotSell` / `ccpa.sensitivePII` if you sell or share PII for cross-context behavioural ads; set `modernSlaveryStatementUrl` if turnover ≥ £36M |
| `src/lib/site.ts` → `cookieConsent` | Flip `enabled: true` once you wire actual analytics; bump `version` on every policy change |
| `src/lib/tokens.ts` → `NOIR_STAGE_COLORS` | Champagne / ivory / rose / obsidian hex stops read by the `ProductStage3D` scene in the lookbook (CSS custom properties are unavailable inside WebGL) |

> `src/lib/site-config.ts` re-exports the façade of `src/lib/site.ts`. Edit `site.ts`: the façade picks the values up automatically.

## Storefront & Marketing Pages

| Page | File | Demo Content |
|------|------|-------------|
| Landing | `src/app/page.tsx` | Hero headline, lead product, all section copy |
| Collection (index) | `src/app/collection/page.tsx` | Collection grid, filters |
| Collection (detail) | `src/app/collection/[slug]/page.tsx` | Per-product detail rendered from `src/lib/catalog.ts` |
| New Arrivals | `src/app/new-arrivals/page.tsx` | Drop copy, featured products |
| Sale | `src/app/sale/page.tsx` | Sale messaging, discounted items |
| Lookbook | `src/app/lookbook/page.tsx` | Editorial scenes, capsule copy |
| Editorial | `src/app/editorial/page.tsx` | Story content, imagery references |
| Craftsmanship | `src/app/craftsmanship/page.tsx` | Process narrative, materials |
| Heritage | `src/app/heritage/page.tsx` | Brand timeline, founding story |
| Sustainability | `src/app/sustainability/page.tsx` | Materials and repairs copy. Say only what you can prove |
| VIP | `src/app/vip/page.tsx` | Membership tiers, benefits |
| Gift Card | `src/app/gift-card/page.tsx` | Denominations, terms |
| Stores | `src/app/stores/page.tsx` | Boutique locations, addresses, hours |
| Size Guide | `src/app/size-guide/page.tsx` | Measurement tables |
| Returns | `src/app/returns/page.tsx` | Returns policy copy |
| Shipping | `src/app/shipping/page.tsx` | Shipping options, lead times |
| About | `src/app/about/page.tsx` | Company values, mission |
| Contact | `src/app/contact/page.tsx` | Contact methods, boutique details, form handler |
| Docs | `src/app/docs/page.tsx` | Documentation copy and links |

## Commerce Shell

| Page | File | Demo Content |
|------|------|-------------|
| Cart | `src/app/cart/page.tsx` | Line items, totals: presentational only |
| Checkout | `src/app/checkout/page.tsx` | Form fields, order summary: no payment backend |
| Wishlist | `src/app/wishlist/page.tsx` | Saved items |
| Account | `src/app/account/page.tsx` | Profile, preferences |
| Order History | `src/app/order-history/page.tsx` | Sample orders |

## Auth Pages

| Page | File | Demo Content |
|------|------|-------------|
| Login | `src/app/login/page.tsx` | Trust signals, form submission handler, presentational only |
| Register | `src/app/register/page.tsx` | Step labels, form handler |
| Forgot Password | `src/app/forgot-password/page.tsx` | Security tips, email domain, form handler |

## Dashboard (Luxury Commerce)

| Page | File | Demo Content |
|------|------|-------------|
| Overview | `src/app/dashboard/page.tsx` | KPI stats, activity feed: replace with your real data |
| Analytics | `src/app/dashboard/analytics/page.tsx` | Charts, sample metrics |
| Campaigns | `src/app/dashboard/campaigns/page.tsx` | Campaign list, performance figures |
| Customers | `src/app/dashboard/customers/page.tsx` | Customer records, segments |
| Orders | `src/app/dashboard/orders/page.tsx` | Order list, fulfilment status |
| Products | `src/app/dashboard/products/page.tsx` | Catalogue rows, inventory |
| Settings | `src/app/dashboard/settings/page.tsx` | Tab labels, account placeholders |

## Legal & Compliance Pages

The kit ships a structural scaffold only, fill in real values, choose
which regions apply to your audience, and **confirm wording with your own
legal counsel**. See `COMPLIANCE.md` for the full breakdown.

| Page | File | Demo Content |
|------|------|-------------|
| Privacy Policy | `src/app/privacy/page.tsx` | All `sections` copy; the inline `Last updated: [REPLACE WITH DATE …]` string; the `[CUSTOMISE: …]` payment-processor/PCI placeholders; `privacy@example.com` contact. Brand name (`Noir`) and entity references are hard-coded in the copy. Replace them by hand (this page does not read `SITE_CONFIG`) |
| Terms of Service | `src/app/terms/page.tsx` | All `sections` copy; the hard-coded `Last updated: 1 April 2026` string; the payment-provider list (Visa/Mastercard/Amex/Apple Pay/Google Pay); the hard-coded `Noir Studio` brand and `England and Wales` / `London` governing-law text. Edit these directly (this page does not wire `companyName` or `jurisdiction` from `SITE_CONFIG`) |
| Cookie Policy | `src/app/cookie-policy/page.tsx` | Cookie categories, retention, third-party processors, `LAST_UPDATED` |
| Accessibility | `src/app/accessibility/page.tsx` | `LAST_REVIEWED` date, `KNOWN_LIMITATIONS` array, accessibility-contact email |
| DMCA | `src/app/dmca/page.tsx` | Designated-agent contact (from `SITE_CONFIG.compliance.dmca`); footer link gated on `regions.us` + agent set |
| Do Not Sell | `src/app/do-not-sell/page.tsx` | GPC documentation, manual flow; footer link gated on `regions.us && compliance.ccpa.doNotSell` |

## Shared Data Files

| File | Demo Content |
|------|-------------|
| `src/lib/catalog.ts` | All products, collections, pricing, capsule labels, tones, notes, highlights |
| `src/lib/live-activity-data.ts` | Sample live-activity feed entries |

## Cookie Consent + Analytics

| File | Behaviour |
|------|-----------|
| `src/components/ui/cookie-consent.tsx` | Consent banner; `Reject all` at parity with `Accept all`, per-category toggles, GPC honoured |
| `src/lib/cookie-consent.ts` | Versioned localStorage helpers (`version` derived from config) |
| `src/components/analytics/analytics-scripts.tsx` | GA loader; reads `process.env.NEXT_PUBLIC_GA_ID`. Consent gating engages **only when `SITE_CONFIG.cookieConsent.enabled === true`**. With the shipped default (`false`), setting `NEXT_PUBLIC_GA_ID` loads GA immediately, flip `cookieConsent.enabled` to `true` before adding a GA ID on a live site if you need consent before analytics fire |

## How to Find Demo Content

The compliance / config / analytics files carry a `/* DEMO_CONTENT` block at
the top. Search for that marker to find them:

```bash
grep -rln "/\* DEMO_CONTENT" src/
```

> **This marker does NOT cover every placeholder surface.** Most storefront,
> marketing, dashboard, and auth pages, and the shared data files
> `src/lib/catalog.ts` and `src/lib/live-activity-data.ts`, hold demo copy
> *without* the marker. Treat the marker as a partial index, and use the
> tables above as the authoritative inventory. To catch the remaining
> hard-coded brand strings, also run:
>
> ```bash
> grep -rln "Noir" src/        # demo brand name spread across page/component copy
> ```
