# Customisation Guide: Motif

Motif is a dark-first, typography-led agency kit. The rebrand surface is intentionally small: three files cover 90% of a full identity swap. Everything else is cascade.

---

## Token Architecture

The kit uses a 3-tier OKLCH colour system:

```
Tier 1 - Primitives   → Bases + fixed brand stops (--p-accent-500, --p-ink-950, --text-primary)
Tier 2 - Semantics    → Role tokens (--accent, --bg-base, --border-default)
Tier 3 - Components   → Tailwind / shadcn bindings (--color-primary, --color-background)
```

**To rebrand:** change Tier 1. Tier 2 and Tier 3 cascade automatically.

---

## Rebrand Checklist

Three files cover 95% of a rebrand (below). One extra file:
`src/app/global-error.tsx`: holds a hex-literal palette because CSS
custom properties are unavailable when the root layout crashes; update
its four constants (`BG_DEEP`, `TEXT_PRIMARY`, `BRAND_ACCENT`,
`BRAND_ACCENT_INK`) when you change the brand.

### 1. `src/lib/site.ts`

Brand, contact and navigation live here. Case studies, team, testimonials and journal
posts live in `src/lib/demo-content-data.ts` and are re-exported from this file. Replace:

| Export | What to change |
|--------|----------------|
| `SITE` | name, tagline, description, url, themeKey, founded |
| `LEGAL_ENTITY` | companyName, registeredAddress, jurisdiction |
| `CONTACT` | new-business, general, press emails |
| `OFFICES` | One entry per studio location, name, address, timezone |
| `NAV_LINKS` | Four items at most |
| `CASE_STUDIES` | Replace all 3 demo studies with real client work |
| `SERVICES` | 3-pillar taxonomy (or collapse to 1 or 2 pillars to match your practice) |
| `TEAM` | Staff names, roles, bios, initials |
| `TESTIMONIALS` | Must be REAL quotes attributed to REAL people. No exceptions |
| `BLOG_POSTS` | Journal content |
| `CLIENT_NAMES` | Marquee strip (only list clients you have written permission to name) |
| `SOCIAL_LINKS` | Instagram / Vimeo / LinkedIn / Are.na by default |

### 2. `src/app/globals.css`

OKLCH tokens defined in `:root` and `html.light`:

| Token | Default | Role |
|-------|---------|------|
| `--bg-deep` | `--p-ink-950` | Deepest black (near-#09090b) |
| `--bg-base` | `--p-ink-900` | Page background |
| `--bg-surface`, `--bg-elevated`, `--bg-overlay` | | Ascending surface hierarchy |
| `--p-accent-500` | `oklch(0.68 0.14 50)` (terracotta) | Primary brand accent: used once per section max |
| `--accent-foreground` | `oklch(0.08 0.012 280)` | Near-black ink on terracotta surfaces (AA contrast) |
| `--text-primary`, `--text-secondary`, `--text-tertiary` | Neutral ink scale | |

**To change accent hue:** update `--p-accent-500` (and its sibling stops `--p-accent-400/600/700`) and re-verify contrast on accent surfaces (buttons, progress bars, accent strips).

Type scale: `--fs-xs` through `--fs-5xl`. Hero uses `--fs-5xl: clamp(2.75rem, 1.5rem + 7.5vw, 13rem)`.

Tracking: `--tracking-display` (-0.03em), `--tracking-heading` (-0.02em), `--tracking-body` (-0.01em), `--tracking-label` (0.15em).

### 3. `src/app/layout.tsx`

Font stack is `Playfair Display` (display) + `Geist` (body) + `Geist Mono` (numeric). All three are free Google Fonts loaded via `next/font/google`, which **downloads and inlines the woff2 files at build time**. This requires network access to `fonts.googleapis.com` during `pnpm build`. For air-gapped builds, swap to `next/font/local` with the Playfair Display and Geist `.woff2` files checked into `public/fonts/`.

To use a licensed typeface instead, add its `.woff2` files, load them with
`next/font/local`, and keep the same CSS variable names.

### 4. Favicon, app icon, OG image

| File | Current state | Replace with |
|------|--------------|--------------|
| `src/app/icon.svg` | Placeholder "M" (the demo Motif mark) | Your 32×32+ SVG logo |
| `public/robots.txt` | Generic allow-all | Your site's rules |
| `public/og-image.png` (1200×630) | **Not shipped**: add your own | Your brand's social card |

Next.js App Router generates favicons automatically from `src/app/icon.svg`. To add an Apple touch icon or a larger PNG favicon, drop `src/app/apple-icon.png` or `src/app/icon.png` alongside.

---

## Signature Animations

Each interaction lives in `src/components/ui/` and can be imported independently:

| Component | File | Props |
|-----------|------|-------|
| `<CursorGlow />` | `cursor-glow.tsx` | Global custom cursor, touch-aware. Mounted in `layout.tsx`. |
| `<Magnetic>` | `magnetic.tsx` | `strength` (0.2–0.6), `radius` (px). Wrap a CTA to enable. |
| `<NameRibbon>` | `name-ribbon.tsx` | `names`, `duration` (seconds), `reverse`. Scrolling row of names, used on `ClientLogos`. |
| `<TurningTiles>` | `turning-tiles.tsx` | Hero background. Draws in its text colour. |
| `<TransitionLink>` | `transition-link.tsx` | Drop-in `next/link` replacement that routes through View Transitions. |

**Disable a component:** remove its import in `layout.tsx` (CursorGlow) or on its page (Magnetic, NameRibbon). The kit degrades gracefully with any subset removed.

**Reduced-motion:** every component reads `useReducedMotion()` and provides an explicit static fallback. Never disable the fallback.

---

## Gotchas

- **Case-study slugs**: URL paths come from the `slug` field in `CASE_STUDIES`. Changing a slug after publish breaks SEO; add a redirect in `next.config.ts` if you need to rename.
- **Award dates and client names**: `src/app/about/page.tsx` contains a demo `AWARDS` array. Update or delete before publishing.
- **Theme toggle**: Present but the kit is designed for dark mode first. If you keep the toggle, check that your accent has AA contrast on the light `#FFFBF5` off-white background.
- **`motif.example` domain**: Update `SITE.url` and every social/contact field before deploying.

---

## Full audit: search for this before publishing

```bash
grep -rn "DEMO_CONTENT" src/          # Every demo data block
grep -rn "motif.example" src/          # Demo domain
grep -rn "Example Street" src/        # Placeholder offices
```

If any grep returns a match, replace it.
