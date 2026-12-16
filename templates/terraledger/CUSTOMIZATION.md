# Customization Guide

This template is designed to be rebranded quickly. Most visual tokens live in `src/app/globals.css`, but a handful of files hardcode hex or OKLCH literals outside the CSS variable system (because they run in contexts where CSS variables are unavailable, WebGL shaders, the root-layout crash screen, viewport `themeColor` metadata). **If you skip the checklist below, those files will still render the default brand palette after rebrand.**

> **Before publishing**, also read [`DEMO_CONTENT.md`](./DEMO_CONTENT.md). It is
> the authoritative replacement checklist for every page that ships with
> illustrative copy (blog posts, testimonials, team bios, legal
> placeholders, integration brand names, metric placeholders). This file
> covers visual/design tokens; DEMO_CONTENT.md covers text/data content.

## Full rebrand checklist

Search for section markers (`SECTION A`, `SECTION B`, `SECTION C`) in `globals.css` to find token blocks regardless of line drift.

| File | Token or pattern to update | Notes |
|------|----------------------------|-------|
| `src/app/globals.css`: SECTION A | `--scope-1/2/3` (emission scope palette) | Drives every emissions chart, badge, and KPI. |
| `src/app/globals.css`: SECTION B | `--primary`, `--background`, `--foreground`, `--muted-foreground`, `--border`, card/surface tokens (light mode) | Default light theme. |
| `src/app/globals.css`: SECTION C | Same tokens in `.dark { }` block | Dark theme. |
| `src/config/site.ts` | `SITE_CONFIG` fields (name, domain, email, social, legal) | Brand strings and contact channels. |
| `src/app/layout.tsx` | `themeColor` hex values in `viewport` export | Must match `--background` hex for both light and dark themes so the mobile browser chrome doesn't flash off-brand on first paint. |
| `src/app/global-error.tsx` | Literal hex values in inline `style` objects | This screen renders when the root layout crashes, so CSS variables are not available. The file header has an annotated checklist of every hex and which token it shadows. |
| `src/lib/tokens.ts`: `GLOBE` export | `scopeFallbackLight` / `scopeFallbackDark` hex values | Hex fallbacks used when `resolveCssColor('--scope-1')` can't parse the computed value (Safari can return raw `oklch()`). Keep approximately aligned with the `--scope-1` token. |
| `src/components/ui/ambient-glow.tsx` | `BG_PRIMARY` const and `color` default prop | Shader colour baked in at module load. |
| `src/app/not-found.tsx` | `BRAND_GLOW` constant `[0.08, 0.54, 0.50]` | Linear-RGB triplet passed as the `color` prop to `AmbientGlow`. Update to match your accent hue (R, G, B in linear light, not gamma-corrected). |
| `src/components/marketing/hero-section-desktop.tsx` | `color={[0.08, 0.54, 0.50]}` (`AmbientGlow` calls) | Both calls use the same teal default. Update both when rebranding. |
| `src/components/marketing/feature-bento.tsx` | `color={[0.08, 0.54, 0.50]}` (`AmbientGlow` call) | Update to match your accent hue alongside the other `AmbientGlow` callsites above. |
| `src/components/ui/ridge-lines.tsx` | None | Draws in the text colour of its wrapper (`text-primary` in the hero), so it follows your palette. |
| `src/components/marketing/feature-bento.tsx` | `SPOTLIGHT` constant | Already uses `color-mix(in srgb, var(--primary) 12%, transparent)`. No edit needed on hue rebrand. |
| `src/components/marketing/how-it-works.tsx` | Inline gradient | Already references CSS variables: no edit needed on hue rebrand. |
| `src/lib/tokens.ts` | JS `DURATION` ladder | Used by GSAP/Motion. Keep aligned with the CSS `--duration-*` values in SECTION F of `globals.css`. |

## Brand Colors

All tokenised colors are defined in `src/app/globals.css` using the OKLCH color space.

### Primary palette (teal)

Search for `--primary` in SECTION B (light) and the `.dark` block in SECTION C of `globals.css`. Change both values to your brand color.

The scope-emission colors (`--scope-1`, `--scope-2`, `--scope-3`) are independent of the primary palette and can be changed separately in SECTION A.

### How OKLCH works

```
oklch(lightness chroma hue)
```

- **Lightness**: 0 (black) to 1 (white)
- **Chroma**: 0 (grey) to ~0.37 (max saturation)
- **Hue**: 0-360 degrees (0 = red, 120 = green, 240 = blue)

To rebrand from teal to blue, change the primary hue from `168` and scope hue from `148.4` to approximately `240` across all tokens.

## Typography

Fonts are loaded in `src/app/layout.tsx`:

- **Geist Sans**: body text (`--font-geist-sans`, from the `geist` package)
- **Geist Mono**: code / data (`--font-geist-mono`, from the `geist` package)
- **Instrument Serif**: display headings (`--font-instrument-serif`, from the `@fontsource/instrument-serif` package)

To swap a font:

1. Change the import in `src/app/layout.tsx` (for example, install another `@fontsource` package, or use `next/font/google`).
2. Update the `variable` name if needed.
3. The CSS variables in `globals.css` (`@theme` block) will pick up the change automatically.

### Using your own font files

The bundled fonts are npm packages, so the build needs no network access once
packages are installed. For a typeface you host yourself, use `next/font/local`:

```tsx
// src/app/layout.tsx
import localFont from "next/font/local";

const brandSerif = localFont({
  src: [
    { path: "./fonts/YourSerif-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/YourSerif-Italic.woff2",  weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif", // keep the same CSS variable name
  display: "swap",
});
```

Place the `.woff2` files under `src/app/fonts/` (or anywhere co-located with
`layout.tsx`). Because you kept the `--font-instrument-serif` variable name, the
`@theme` block in `globals.css` continues to consume it without further edits.

For licensed commercial fonts, verify the licence covers self-hosting from a
static export before deploying.

## Animation & Motion

### Timing tokens

Motion timing is defined in SECTION F of `globals.css`:

- `--duration-instant` (100ms): micro-interactions
- `--duration-fast` (200ms): hover states
- `--duration-base` (400ms): default transitions
- `--duration-normal` (400ms): alias of `--duration-base` kept for back-compat
- `--duration-slow` (700ms): section reveals

> If you also edit the JS timing ladder in `src/lib/tokens.ts` (used by GSAP/Motion),
> keep the values aligned with the CSS ladder or JS- and CSS-driven animations on
> the same element will desync.

### Easing curves

- `--ease-default`: general-purpose
- `--ease-emphasis`: attention-drawing entrances
- `--ease-decelerate`: elements entering the viewport
- `--ease-accelerate`: elements exiting

### Disabling animations

The template uses a no-motion-first approach. All animations respect `prefers-reduced-motion`. To disable animations globally during development, enable "Reduce motion" in your OS accessibility settings.

## Theme (Dark / Light Mode)

- **Light mode** is the default.
- Dark mode is activated via the `.dark` class on `<html>` (class strategy, not media).
- The toggle button is in the site header and the dashboard header.
- Theme preference is stored in `localStorage` under the key `"theme"`.
- To change the default theme, update the `defaultTheme` prop in `src/app/layout.tsx` on the `<ThemeScript>` component.

## Adding / Removing Pages

Pages live in `src/app/`. Each folder is a route:

```
src/app/
  page.tsx              -> /
  pricing/page.tsx      -> /pricing
  blog/page.tsx         -> /blog
  dashboard/page.tsx    -> /dashboard
  ...
```

To add a page, create a new folder with a `page.tsx` file. To remove one, delete the folder. Update the navigation links in:

- `src/components/marketing/site-header.tsx` (marketing pages)
- `src/components/dashboard/dashboard-shell.tsx` (dashboard sidebar)
- `src/components/marketing/site-footer.tsx` (footer links)

## Mock Data

All demo/mock data is co-located with its consuming component or page. Look for:

- Constants at the top of page files (e.g., `const FEATURES = [...]`)
- Data arrays in component files (e.g., `const NOTIFICATIONS = [...]`)
- `src/config/site.ts`: company name, tagline, contact emails, social links

To rebrand, edit `src/config/site.ts`: that's the single source of truth for brand name, domain, contact emails, legal entity, and compliance chip. All components read from `SITE_CONFIG.name` etc. Demo content files are marked with `/* DEMO_CONTENT */` block markers; replace copy in those files before launch (see `DEMO_CONTENT.md`).

## Site Configuration

`src/config/site.ts` is the single source of truth for:

- Company name and tagline
- Contact emails (legal, security, sales, DPO, support)
- Social media links
- Legal metadata (jurisdiction, entity names)
- SEO / Open Graph defaults
