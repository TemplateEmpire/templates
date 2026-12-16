/**
 * SpendArc Design Tokens — SpendArc Fintech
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
// Non-CSS fallback palette — used by Three.js, Canvas, raw WebGL, and the
// global-error boundary (where CSS custom properties are unavailable).
//
// SINGLE SOURCE OF TRUTH for brand-coloured hex literals. Anywhere a
// component needs a literal hex (because it cannot read var(--brand-accent)),
// import BRAND from this file rather than typing the hex by hand. Keep in
// sync with globals.css `--p-accent-*` primitives.
//
// Values mirror SpendArc SpendArc's deep-navy palette (hue 250°):
//   --p-accent-500 oklch(0.65 0.16 250) ≈ #5a7fc4 (mid navy / hover)
//   --p-accent-600 oklch(0.45 0.14 250) ≈ #3a5a9a (canonical brand)
//   --p-accent-700 oklch(0.35 0.12 250) ≈ #2c456f (pressed / border)
//
// When forking to a new kit: change globals.css OKLCH primitives, then
// regenerate the hexes below via https://oklch.com.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-600 (canonical brand). */
    accent: "#3A5A9A",
    /** Foreground (text/icon) colour for surfaces painted with `accent`.
        sRGB hex matching --primary-foreground oklch(0.96 0.008 250) — a
        near-white with a faint cool tint. Used by opengraph-image.tsx for
        the monogram glyph on the navy accent tile, so rebrand stays a
        single-file edit. */
    foreground: "#F3F4FA",
    /** Same colour as `r, g, b` components — used inside `rgba(${color}, alpha)` template strings. */
    accentRgb: "58, 90, 154",
    /** Hover state — matches --p-accent-500. */
    hover: "#5A7FC4",
    /** Glow / outer shadow alpha. */
    glow: "rgba(58,90,154,0.2)",
    /** Subtle background tint. */
    muted: "rgba(58,90,154,0.08)",
  },
  /** Surface palette for the global-error boundary — neutral darks/lights
      so a kit fork that just edits BRAND.primary still gets a sensible
      crash screen without a separate edit. */
  surface: {
    bg: "#0A0A0F",
    bgLight: "#FFFFFF",
    fg: "#F0F0FF",
    fgMuted: "#9898B8",
    fgDim: "#6060A0",
    border: "rgba(255,255,255,0.08)",
    overlay: "rgba(255,255,255,0.06)",
  },
  /** Status palette — used inside global-error for the error icon panel. */
  status: {
    danger: "#F87171",
    dangerSoft: "rgba(239,68,68,0.08)",
    dangerBorder: "rgba(239,68,68,0.2)",
  },
} as const;
