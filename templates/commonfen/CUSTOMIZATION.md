# Customisation

Every visible setting lives in one file: `src/lib/site-config.ts`. Edit it to replace the demo branding with your own. Everything else, colours, fonts, layout, is standard Next.js + Tailwind.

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
:root[data-preset="commonfen"] {
  --accent: oklch(0.74 0.16 65);  /* hue 65 = amber. Change the last number. */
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

Display font (headings) is exposed through `--font-display-family` in `src/app/globals.css`.
Builds do not fetch Google Fonts at runtime and do not bundle Bricolage Grotesque
by default. The named family is a preference token: browsers use it only when the visitor
self-hosts it or the visitor has it installed, then fall back to the system sans stack.

```css
:root[data-preset="commonfen"] {
  --font-display-family: "Bricolage Grotesque", var(--font-sans);
}
```

If you need to guarantee a specific typeface, self-host the font files in `public/fonts`,
add an `@font-face` block in `src/app/globals.css`, then point `--font-display-family`
at that family name.

## 4. Logo

Replace `src/app/icon.svg` (favicon) and `public/logo.svg` (header logo). The header reads `public/logo.svg` directly, no code change needed if the filename stays the same.

## 5. Legal pages

`src/app/(marketing)/privacy/page.tsx` and `src/app/(marketing)/terms/page.tsx` are marked `/* DEMO_CONTENT */` at the top. Review and replace with your own legal text. Both pages read company name + contact emails from `site-config.ts`, so you do NOT need to replace those strings, just the body copy.

> **Important:** These pages are placeholder content. Have a lawyer review before shipping publicly.

## 6. Demo content

Files marked `/* DEMO_CONTENT */` contain demo data that should be replaced before shipping:

- `src/app/page.tsx` - homepage community demo surface
- `src/lib/db/seed.ts`: demo users, posts, follows, comments, hashtags

Grep for `DEMO_CONTENT` to find them all:

```bash
grep -r "DEMO_CONTENT" src/
```

## 7. Routes

Public (marketing) routes are under `src/app/(marketing)/`. Authenticated routes are under `src/app/(dashboard)/`. Auth routes (login/register) are under `src/app/(auth)/`.

To remove a route, delete its folder. Next.js App Router will drop it from the build automatically.

## 8. Email templates

Email templates live in `src/lib/email/`. They use string templates with `{{variable}}` placeholders. Company name and product name read from `SITE_CONFIG` so no per-template edits are needed.

Transactional email is sent via Nodemailer (SMTP). Configure `SMTP_*` in `.env` to enable. Without SMTP, emails log to console in dev, useful for testing.

## 9. SEO metadata

Base metadata is in `src/app/layout.tsx`. Per-page metadata is in each page's `export const metadata`. All pages use `SITE_CONFIG.productName` in the title, so updating the config propagates everywhere.

## 10. Footer links

Footer links live in `src/components/landing/footer.tsx`. They point at real internal routes by default; replace or extend them with your own `/docs`, `/changelog`, `/support`, social, or external URLs. Use `SITE_CONFIG.urls.*` where you want the config to drive them.

## 11. Dashboard widgets

Dashboard widgets live in `src/app/(dashboard)/dashboard/page.tsx`. They read from `/api/dashboard/*` endpoints. Add or remove widgets by editing the page; the API endpoints are standalone route handlers in `src/app/api/dashboard/`.

## 12. No billing

Billing is intentionally absent from this template. If you need
subscriptions, plans, invoices, Stripe checkout, or a customer portal,
either pair this with our SaaS Starter template or wire your own
Stripe integration into the existing service/route layout.

---

## 13. Image uploads

Set `UPLOAD_PROVIDER` in `.env`:

| Value | Storage | Config |
|-------|---------|--------|
| `local` (default) | `/uploads/` for scoped post media and `/public/avatars/` for profile avatars on the server filesystem | No extra vars needed |
| `s3` | S3-compatible object storage | `S3_BUCKET`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_REGION`, `S3_PUBLIC_URL` |

For production, single-container deployments can use `local` with the `prod-uploads:/app/uploads` and `prod-avatars:/app/public/avatars` volumes from `docker-compose.prod.yml`. Multi-replica deployments should use `s3` (Cloudflare R2, AWS S3, Backblaze B2, etc.) so social feed media can be resolved after the post visibility check.

Validation limits are in `src/services/upload.service.ts`, and image validation checks magic bytes rather than trusting the submitted MIME type.

## 14. Feed cache

The home feed is cached in-process with a 5-minute TTL (`src/lib/feed-cache.ts`). This works for single-process deployments (single Vercel function instance or single Docker container).

**For multi-instance deployments** (Vercel Edge, horizontal scaling), replace the in-process Map with Redis:

```ts
// Replace getFeedCache / setFeedCache / invalidateFeedCache
// in src/lib/feed-cache.ts with ioredis equivalents.
// Add REDIS_URL to your .env and production environment variables.
```

Adjust the TTL by changing `TTL_MS` in `feed-cache.ts`.

## 15. Profile visibility default

New users get `profileVisibility: 'public'` by default. Change the default in the `users` schema (`src/lib/db/schema.ts`) and propagate via a migration:

```sql
ALTER TABLE "users" ALTER COLUMN "profile_visibility" SET DEFAULT 'private';
```

Add a UI toggle in Settings for users to switch between public and private.

## 16. Notification polling interval

The notification bell polls `GET /api/notifications?unreadOnly=true` every 30 seconds. Change the interval in the notifications component. For real-time delivery, upgrade to TP tier which includes Server-Sent Events or WebSockets.

## 17. Content moderation

The admin moderation queue lives at `/admin/reports` (admin-only route). Admins can mark reports as `reviewed` or `dismissed` via `PATCH /api/admin/reports/{id}`.

Add email alerts to `src/app/api/admin/reports/route.ts` if you want admins notified on new reports.

## Checklist before shipping publicly

- [ ] Updated `src/lib/site-config.ts` with your real brand and contact emails
- [ ] Replaced legal pages (privacy + terms) with lawyer-reviewed copy
- [ ] Replaced homepage and community demo copy
- [ ] Replaced logo + favicon
- [ ] Generated production `JWT_SECRET` and `OAUTH_STATE_SECRET`
- [ ] Configured SMTP for transactional email
- [ ] Ran pre-flight checks: `pnpm type-check && pnpm lint && pnpm audit:prod` (all green)
- [ ] Replaced your `SEED_PASSWORD` (if DEMO_MODE=true on public deployment)
