/**
 * Ascend — EdTech Design Tokens
 *
 * CSS variables live in globals.css.
 * Use these in Motion, GSAP, and inline style props.
 */

export const EASE = {
  outExpo: [0.22, 1, 0.36, 1] as const,
  outQuint: [0.16, 1, 0.3, 1] as const,
  outCubic: [0.33, 1, 0.68, 1] as const,
  inOutCubic: [0.65, 0, 0.35, 1] as const,
  spring: [0.34, 1.56, 0.64, 1] as const,
} as const;

export const DURATION = {
  instant: 0.1,
  fast: 0.2,
  base: 0.35,
  smooth: 0.6,
  slow: 0.8,
  dramatic: 1.1,
} as const;

export const STAGGER = {
  tight: 0.04,
  base: 0.08,
  loose: 0.12,
} as const;

export const OFFSET = {
  subtle: 12,
  base: 24,
  medium: 40,
  large: 64,
  hero: 80,
} as const;

export const Z = {
  base: 0,
  elevate: 10,
  dropdown: 100,
  overlay: 200,
  modal: 300,
  toast: 400,
  header: 50,
} as const;

// ---------------------------------------------------------------------------
// Non-CSS fallback palette — shared brand-coloured literals for any
// runtime where CSS custom properties aren't available: Three.js, Canvas,
// raw WebGL, the OG image renderer (next/og runs at build time and cannot
// read CSS custom properties), and any future global-error boundary
// adoption. (global-error.tsx currently hardcodes its own palette; this
// module is the place to migrate it to.)
//
// SINGLE SOURCE OF TRUTH for brand-coloured hex literals. Anywhere a
// component needs a literal hex (because it cannot read var(--brand-indigo)),
// import BRAND from this file rather than typing the hex by hand. Keep in
// sync with globals.css `--p-accent-*` primitives.
//
// Ascend — indigo 270°:
//   --p-accent-400 oklch(0.70 0.16 270) ≈ #7896FF (hover/glow)
//   --p-accent-500 oklch(0.58 0.18 270) ≈ #526EE3
//   --p-accent-600 oklch(0.46 0.16 270) ≈ #374CB0 (brand)
//   --p-accent-700 oklch(0.36 0.14 270) ≈ #233285 (pressed/border)
//
// When forking to a new kit: change globals.css OKLCH primitives, then
// regenerate the hexes below via https://oklch.com.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-600 (brand indigo). */
    accent: "#374CB0",
    /** Foreground (text/icon) colour for surfaces painted with `accent`.
        Light text on the indigo accent — mirrors `BRAND.surface.fg`. */
    foreground: "#EEEFF5",
    /** Same colour as a comma-separated `r, g, b` triplet — drop into
        `rgba(${BRAND.primary.accentRgb}, <alpha>)` to build runtime
        alpha variants. */
    accentRgb: "55, 76, 176",
    /** Hover state — matches --p-accent-500. */
    hover: "#526EE3",
    /** Glow / outer shadow alpha. */
    glow: "rgba(55,76,176,0.2)",
    /** Subtle background tint — used as OG radial-gradient fill. */
    muted: "rgba(55,76,176,0.18)",
  },
  /** Surface palette — mirrors globals.css `--bg-base` / `--text-*` in
      dark mode. Used by opengraph-image.tsx (and available to any other
      runtime — Canvas, WebGL, a future global-error rewrite — where CSS
      custom properties are unavailable). */
  surface: {
    bg: "#0E0F1A",                  // dark mode --bg-base
    bgLight: "#F7F9FB",             // light mode --bg-base
    fg: "#EEEFF5",                  // dark mode --text-primary
    fgMuted: "#82878C",             // dark mode --text-secondary
    fgDim: "#55585D",               // dark mode --text-tertiary
    border: "rgba(255,255,255,0.08)",  // dark-mode hairline
    overlay: "rgba(255,255,255,0.06)", // dark-mode raised surface
  },
  /** Status palette — used inside global-error for the error icon panel. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
