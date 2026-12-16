# Customisation Guide: Orbit

## Token Architecture

This kit uses a **3-tier OKLCH colour system**:

```
Tier 1: Primitives    → Named colour stops (--p-accent-400, --p-ink-950, etc.)
Tier 2: Semantics     → Role-based tokens (--brand-accent, --bg-deep, --text-primary)
Tier 3: Components    → Tailwind/shadcn tokens (--color-primary, --color-background)
```

**To rebrand:** change the Tier 1 primitives. Tiers 2 and 3 cascade
automatically. The kit's accent is **steel cyan, hue 205°**. The
`--p-accent-*` scale in `globals.css` is the single hue knob.

## Rebranding Checklist

A full visual rebrand reduces to a tight set of files: `SITE` brand strings
(plus compliance settings), `globals.css` Tier 1 OKLCH primitives, and the
`BRAND` hex palette in `tokens.ts` for the few contexts that cannot read CSS
custom properties. Fonts swap in `layout.tsx`, brand assets land in
`public/`, and demo content always requires manual review with your legal
counsel.

### 1. `src/lib/site.ts` (single source of truth for brand strings)

`SITE` is the canonical brand object. `src/lib/site-config.ts` is a thin
adapter that spreads `SITE` and re-shapes the legal-entity block for the
footer. Edit `site.ts`:

- `name`: your product name
- `tagline`: one-line product pitch
- `url`: your production URL
- `description`: meta description used by `layout.tsx`
- `twitterHandle`: your handle (or remove)
- `contact.*`: all email roles + phone
- `legalEntity.*`: every `REPLACE WITH …` field (UK Companies Act §82 + UK
  GDPR + US state privacy)
- `regions`: switch off any region you do not serve (`uk`, `eu`, `us`)
- `compliance.*`: fill in DMCA / CCPA / Modern Slavery flags as applicable

### 2. `src/app/globals.css` (Tier 1 OKLCH primitives)

Change the single **`--p-accent-hue`** knob at the top of the `:root` block
(default `205` = steel cyan). The entire `--p-accent-*` ramp, the
`--brand-accent*` aliases, and every accent-derived glow
(`--glow-accent-soft`, `--glow-cursor`, `--glow-pulse-*`) are written as
`oklch(L C var(--p-accent-hue) / A)`, so they all re-hue from that one value.
The background ink tints sit at hue `190` (accent − 15) to stay hue-coherent.
Shift them with the accent if you change vertical.

> **Note:** semantic *status* hues (priority red/amber, done-green,
> todo-blue), the categorical `--viz-*` avatar hues, and the generic
> `--glow-spotlight` amber are intentionally **fixed**. They do not cascade
> from `--p-accent-hue`, so status semantics and data-viz legibility survive
> a rebrand. Only the accent family follows the knob.

### 3. `src/lib/tokens.ts` (non-CSS hex palette)

`BRAND` is the single source of truth for hex literals where CSS custom
properties cannot be read: the global-error boundary and any glow/rgba
strings. After changing the hue in step 2, regenerate the hexes via
[oklch.com](https://oklch.com) and update `BRAND.primary.accent`,
`accentRgb`, `hover`, and related fields to match. The hero background
(`src/components/ui/orbit-paths.tsx`) draws in its text colour, so it needs no edit.

### 4. `src/app/layout.tsx` (fonts)

The kit loads **Manrope** (display) and **Inter** (body) via
`next/font/google`:

- Replace the `Manrope` / `Inter` imports with your fonts of choice
- Keep the CSS-variable wiring (`--font-manrope`, `--font-inter`) or rename
  it consistently in `globals.css` (`--font-display`, `--font-inter`)

**Self-hosting fonts (air-gapped / restricted-egress builds):**

1. Download the `.woff2` files from [Google Fonts](https://fonts.google.com),
   click **Download family** on each font's page
2. Place the files in `public/fonts/`
3. In `src/app/layout.tsx`, replace `next/font/google` with
   `next/font/local`:
   ```ts
   import localFont from "next/font/local";
   const manrope = localFont({ src: "../../public/fonts/Manrope-Variable.woff2", variable: "--font-manrope" });
   ```
4. Remove the `next/font/google` imports entirely. The build no longer
   requires outbound HTTPS to `fonts.googleapis.com`
5. Drop `https://fonts.gstatic.com` from the `font-src` directive **and**
   `https://fonts.googleapis.com` from the `style-src` directive in your
   hosting platform's Content-Security-Policy header. Neither is needed
   once `next/font/google` is removed (matching the note in INSTALLATION.md
   § Security Headers)

### 5. `public/` (brand assets)

Drop your own assets into `public/`:

- `favicon.ico`
- `icon.svg`
- `og-image.png` (1200×630)
- `apple-icon.png` (180×180, optional)
- Any logo / illustration files referenced by your kit

### 6. Legal, marketing, and dashboard demo content

Replace per the inventory in `DEMO_CONTENT.md`. All project / sprint / team
fixtures live in `src/lib/mock-data.ts` and `src/lib/live-activity-data.ts`.
Confirm legal wording with your counsel before publishing. The kit ships
the structural scaffold only.

## Dark/Light Mode

The kit defaults to dark mode (`className="dark"` on `<html>`). The theme
toggle uses `ThemeScript` to prevent FOUC and `Providers` for React context.
Light-mode overrides live in `globals.css`. If you find a class that doesn't
invert correctly, prefer migrating ad-hoc `white/N` usage to semantic tokens
(`--border-subtle`, `--hover-bg`, `--bg-glass`) which already invert.

## Adding New Pages

1. Create `src/app/your-page/page.tsx`
2. Import the layout chrome from `@/components/layout/`
3. Use `animate-enter` for CSS entrance animations
4. Use the display font for headings (`--font-display` / Manrope)
5. Use semantic colour tokens (`--text-primary`, `--bg-surface`,
   `--brand-accent`, etc.). Never hardcode hex/rgba

## Demo Content

Every file with demo content carries a `/* DEMO_CONTENT` block at the top.
Enumerate them with:

```bash
grep -rln "/\* DEMO_CONTENT" src/
```

See **DEMO_CONTENT.md** for a complete inventory of all content that must be
replaced.
