# Customisation Guide: Ember

> Marketing kit · Next.js 16 App Router · Tailwind v4 · TypeScript strict · static export.
> Brand colour: **coral / red, OKLCH hue 22°**. Dark mode is the default.

## Token Architecture

A 3-tier OKLCH colour system lives in `src/app/globals.css`:

```
Tier 1: Primitives  → Named colour stops: --p-accent-50…950 (coral, hue 22°),
                       --p-ink-50…950 (warm near-black, hue 7° = accent − 15°)
Tier 2: Semantics   → Role tokens: --primary, --bg, --card, --border,
                       --text-primary, --gradient-hero, --glow-*, --severity-*
Tier 3: Components  → Tailwind/shadcn arbitrary props: bg-(--card), text-(--primary), …
```

**To re-brand the colour, change the one `--p-accent-hue` knob in `globals.css` and everything CSS cascades automatically.** The accent ramp, the `--gradient-hero/edge`, both the `--glow-*` and `--heat-*` ramps, the premium card shadows, the accent halo / spotlight / border glows, and the audience-heatmap hue all derive from it. (For a matched warm canvas, optionally set the `--p-ink-*` ramp hue to `accent − 15`.) Tiers 2 and 3 inherit; no per-component edits.

### The two colour surfaces that are NOT plain CSS

CSS custom properties can't be read by a WebGL shader, a build-time image, or an SSR crash page. Ember handles each so a re-hue still reaches them:

| Surface | How it gets the brand colour | On re-hue |
|---|---|---|
| **Hero orb** (`components/sections/hero.tsx`) | `useBrandColors()` (`src/lib/use-brand-colors.ts`) reads `--primary` / `--p-accent-300` from the live DOM at runtime and re-reads on theme change | **Automatic**: follows globals.css, no edit |
| **OG image** (`app/opengraph-image.tsx`) | Imports `BRAND` from `src/lib/tokens.ts` | Edit `BRAND` in tokens.ts |
| **Crash page** (`app/global-error.tsx`) | Imports `BRAND` from `src/lib/tokens.ts` | Edit `BRAND` in tokens.ts |
| **Favicon** (`app/icon.svg`) | Static SVG `fill` literal | Edit the hex in icon.svg |
| **WebGL fallback uniforms** (`ambient-glow.tsx`, `error.tsx`) | RGB-float triplets (error/danger semantics, not the brand accent) | Usually leave: these are status colours |

So a full colour re-brand is: **`globals.css` Tier-1 hue** + **`tokens.ts` `BRAND` hexes** + **`icon.svg`**. Everything else cascades.

> `src/lib/tokens.ts` is the single source of truth for literal-hex contexts. `BRAND.primary.accent`, `BRAND.surface.*`, etc. must stay in sync with the OKLCH primitives, the file documents the sRGB equivalents.

## Rebranding Checklist

### 1. `src/config/site.ts`: brand metadata (single source of truth)

```ts
export const SITE_CONFIG = {
  name: "Ember",
  tagline: "Build. Ship. Grow.",
  url: "https://ember.example",
  legal: { /* effective dates, copyright name */ },
  nav: [ /* header nav items */ ],
  social: { twitter, github, linkedin },     // "/#" sentinels hide the icons
  contact: { email, sales, legal, privacy, security },
  legalEntity: { companyName, companyNumber, placeOfRegistration, registeredAddress, vatNumber, regulator, regulatorNumber },
  regions: { uk, eu, us },                   // toggles region-conditional legal links
  compliance: { dmca, ccpa, modernSlaveryStatementUrl },
};
```

Every page reads `SITE_CONFIG`. The `legalEntity` defaults are deliberate `REPLACE WITH …` sentinels (an unedited build is visibly wrong, not plausibly-real). Fill them with your real registered-entity details before publishing.

### 2. `src/app/globals.css`: colour

- **Coral hue:** change the single `--p-accent-hue` token (default `22`; line under "PRIMITIVE: Coral accent ramp"). The whole accent family: ramp, gradients, `--glow-*` / `--heat-*` ramps, card shadows, accent halo / spotlight / border glows, and the audience-heatmap hue, cascades from it. For a non-warm brand, also set the `--p-ink-*` ramp hue to `your-hue − 15`.
- **Chroma:** the ramp ships at 0.17 (a clean coral). Bump toward 0.20 for more saturation if your hue tolerates it.
- The green success glows (`--glow-success*`) and the categorical chart hues are intentionally **not** accent-derived (success is semantic; chart series stay separable), so they don't re-hue with the knob.

### 3. `src/lib/tokens.ts`: literal-hex fallbacks

Update `BRAND.primary.accent` / `.hover` / `.accentRgb` / `.glow` / `.muted` and `BRAND.surface.*` to the sRGB equivalents of your new OKLCH values (convert at oklch.com or via the canvas trick `useBrandColors` uses). Feeds the OG image, crash page, and any WebGL default.

### 4. `src/app/icon.svg`: favicon

Static SVG. Update the `<rect fill="…">` to your brand hex.

### 5. Fonts: `src/app/layout.tsx` + `globals.css`

The kit loads two fonts in `layout.tsx`:

- **Sans / body:** `Geist` via `next/font/google` → `--font-geist-sans` → `--font-sans`
- **Display / headings:** `Hanken Grotesk` via `next/font/google` → `--font-hanken` → `--font-display`

To change the display font, replace the `Hanken_Grotesk` import in `layout.tsx` and keep the `--font-hanken` variable (or rename it and update `--font-display` in `globals.css`). Use `next/font/local` for a font you host yourself. Headings use `font-display`; body uses the default sans.

### 6. `public/` + OG image

- Favicon is `src/app/icon.svg` (above). Replace `public/` brand assets (logos) as needed.
- The social share image is **generated at build time** by `src/app/opengraph-image.tsx` (reads `SITE_CONFIG` + `BRAND`). No static `og-image.png` to replace; restyle the component if desired.

### 7. Demo content

Every page with sample content carries a `/* DEMO_CONTENT */` header. See **DEMO_CONTENT.md** for the full replacement inventory.

## Kit-specific surfaces

- **Hero orb** (`components/ui/ember-orb.tsx`, used in `components/sections/hero.tsx`): a small WebGL shader with no library behind it. It takes its colours through the `core` and `glow` props, which `useBrandColors()` fills from `globals.css`. A theme-aware contrast scrim sits between the orb and the hero text.
- **Audience cluster map** (`components/ui/audience-cluster-map.tsx`): the signature visualisation. Cluster tones read `var(--p-accent-500)` / `--p-status-bounced` / `--p-cluster-dormant`, re-hues with the brand.

## Dark / Light Mode

Dark is the default (`className="… dark"` on `<html>` in `layout.tsx`). Light mode applies via the `.light` class (theme toggle). All tokens have light-mode values under the `@variant dark` / light blocks in `globals.css`; the scrim and orb are theme-aware. Test both.

## Adding New Pages

1. Create `src/app/your-page/page.tsx`.
2. Import `Navbar` / `Footer` from `@/components/layout/`.
3. Use semantic tokens only: `text-(--fg)`, `bg-(--card)`, `text-(--primary)`, `border-(--border)`, `--severity-*` for status. **Never** hardcode hex or Tailwind named colours (`bg-violet-500`, etc.). They won't follow a re-hue.
4. Use `font-display` for headings, `animate-enter` for entrance.
