/**
 * Cortex — AI Agents Design Tokens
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

export const CORTEX_VISUAL_COLORS = {
  cyan: "#00D5E4",
  violet: "#7B2FBE",
  violetLight: "#9B4FDE",
  violetSoft: "#B07FEE",
  violetDeep: "#4A1A70",
  ballShadow: "0 0 60px 20px rgba(123, 47, 190, 0.25)",
} as const;

// ---------------------------------------------------------------------------
// BRAND — sRGB hex equivalents of the OKLCH primitives in globals.css.
//
// When forking to a new kit: change globals.css OKLCH primitives, then
// regenerate the hexes below via https://oklch.com.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-400 (brand, dark-mode default). */
    accent: "#B07CFF",
    /** Foreground (text/icon) colour for surfaces painted with `accent`.
        Resolves the same value as `--color-primary-foreground` in
        globals.css (which is `var(--bg-deep)` — dark text on the
        electric-violet accent). Hex sourced from `--bg-deep` (the same
        value `BRAND.surface.bg` reads). Use whenever an inline style
        sets `background: BRAND.primary.accent` so the contrast pair
        stays consistent with the rest of the kit and is rebrand-aware
        in a single edit. */
    foreground: "#010104",
    /** Same colour as 32-char rgba components (glow string format: `r, g, b`). */
    accentRgb: "176, 124, 255",
    /** Hover state — matches oklch(0.76 0.18 298). */
    hover: "#C094FF",
    /** Glow / outer shadow alpha. */
    glow: "rgba(176,124,255,0.3)",
    /** Subtle background tint. */
    muted: "rgba(176,124,255,0.14)",
  },
  /** Surface palette — mirrors --bg-deep / --text-* so static-export
      surfaces that cannot read CSS custom properties (opengraph-image,
      global-error) match the rest of the kit. */
  surface: {
    bg: "#010104",                  // dark-mode background, mirrors --bg-deep
    bgLight: "#F4F5F9",             // light-mode background, mirrors --bg-deep html.light
    fg: "#EAEAF2",                  // primary text, mirrors --text-primary dark
    fgMuted: "#7F7F89",             // secondary text, mirrors --text-secondary
    fgDim: "#707179",               // tertiary text, mirrors --text-tertiary
    border: "rgba(255,255,255,0.08)",  // dark-mode hairline
    overlay: "rgba(255,255,255,0.06)", // dark-mode raised surface
  },
  /** Status palette. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
