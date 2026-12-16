/**
 * Routewold — Design Tokens
 *
 * Motion / animation tokens for Motion, GSAP, and inline style props.
 * Colour tokens live in src/app/globals.css (OKLCH custom properties).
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
// Non-CSS fallback palette — used by Three.js, Canvas, raw WebGL, the
// global-error boundary (where CSS custom properties are unavailable),
// and the OG image renderer (next/og runs at build time and cannot read
// CSS custom properties).
//
// Source for brand-coloured hex literals in new code; some
// legacy call sites (e.g. global-error.tsx, customer-tracking-data.ts)
// still carry hardcoded hexes pending migration. Anywhere a component
// needs a literal hex (because it cannot read var(--accent)), import
// BRAND from this file rather than typing the hex by hand. Keep in
// sync with globals.css `--p-accent-*` primitives.
//
// Routewold — lime 118° primary + warm amber/orange 45° secondary
// (logistics convention: lime = on-time/in-motion, amber = delays/alerts):
//   --p-accent-400 oklch(0.82 0.17 118) ≈ #C8E76C (hover)
//   --p-accent-500 oklch(0.78 0.18 118) ≈ #B6DC5A (accent)
//   --p-accent-600 oklch(0.66 0.17 118) ≈ #95B83C
//   --p-accent-700 oklch(0.48 0.14 118) ≈ #62801C (text on white, AA)
//   --p-warn-500   oklch(0.72 0.18  45) ≈ #E29257 (warm orange secondary)
//
// When forking to a new kit: change globals.css OKLCH primitives, then
// regenerate the hexes below via https://oklch.com.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-500 (lime accent). */
    accent: "#B6DC5A",
    /** Foreground (text/icon) colour for surfaces painted with `accent`.
        Dark ink on bright lime — matches --accent-foreground. */
    foreground: "#0F0F1A",
    /** Comma-separated RGB for any legacy rgba() interpolation. */
    accentRgb: "182, 220, 90",
    /** Hover state — matches --p-accent-400. */
    hover: "#C8E76C",
    /** Glow / outer shadow alpha — matches --accent-glow. */
    glow: "rgba(182,220,90,0.25)",
    /** Subtle background tint — used as OG radial-gradient fill. */
    muted: "rgba(182,220,90,0.18)",
  },
  /** Secondary palette — warm amber/orange 45° for delays, alerts, and
      logistics-domain warnings (legitimate dual-accent kit). */
  secondary: {
    /** sRGB hex matching --p-warn-500 (warm orange). */
    accent: "#E29257",
    /** Comma-separated RGB. */
    accentRgb: "226, 146, 87",
    /** Glow — matches the amber warn ramp (oklch 0.72 0.18 45 / 0.22). */
    glow: "rgba(226,146,87,0.22)",
    /** Subtle background tint. */
    muted: "rgba(226,146,87,0.12)",
  },
  /** Surface palette — mirrors globals.css `--bg-deep` / `--text-*` in
      dark mode. Palette for surfaces where CSS custom
      properties are unavailable (e.g. next/og at build time, raw
      WebGL/Canvas, error boundaries). */
  surface: {
    bg: "#0A0A14",                  // dark mode --bg-deep (p-ink-950)
    bgLight: "#F8F7F9",             // light mode --bg-deep
    fg: "#F4F4F6",                  // dark mode --text-primary
    fgMuted: "#B4B3B8",             // dark mode --text-secondary
    fgDim: "#99979D",               // dark mode --text-tertiary
    border: "rgba(255,255,255,0.10)",  // dark-mode --border-default
    overlay: "rgba(255,255,255,0.06)", // dark-mode raised surface
  },
  /** Status palette — used inside global-error for the error icon panel. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
