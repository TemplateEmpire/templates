/**
 * Motif Motif — Agency Design Tokens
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
// Non-CSS fallback palette — used by Three.js, Canvas, raw WebGL, the
// global-error boundary (where CSS custom properties are unavailable),
// and any inline-style consumer that cannot read CSS custom properties
// (e.g. next/og's edge-runtime ImageResponse).
//
// SINGLE SOURCE OF TRUTH for brand-coloured hex literals. Keep in sync
// with globals.css `--p-accent-*` + `--p-ink-*` primitives.
//
// Motif Motif — terracotta hue 50°:
//   --p-accent-400 oklch(0.78 0.14 50) ≈ #FE9B61 (hover)
//   --p-accent-500 oklch(0.68 0.14 50) ≈ #DC7B40 (canonical brand)
//   --p-accent-600 oklch(0.56 0.14 50) ≈ #B35713 (pressed/border)
//
// When forking to a new kit: change globals.css OKLCH primitives, then
// regenerate the hexes below via https://oklch.com.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-500 (canonical brand). */
    accent: "#DC7B40",
    /** Foreground (text/icon) colour for surfaces painted with `accent`.
        Resolves the same value as `--accent-foreground` /
        `--color-accent-foreground` in globals.css (dark ink on the
        terracotta accent). Hex sourced from `--p-ink-950`. Use whenever
        an inline style sets `background: BRAND.primary.accent` so the
        contrast pair stays consistent with the rest of the kit and is
        rebrand-aware in a single edit. */
    foreground: "#010102",
    /** Same colour as a 3-channel RGB triplet (magic-bento glow string format: `r, g, b`). */
    accentRgb: "220, 123, 64",
    /** Hover state — matches --p-accent-400. */
    hover: "#FE9B61",
    /** Glow / outer shadow alpha. */
    glow: "rgba(220,123,64,0.2)",
    /** Subtle background tint. */
    muted: "rgba(220,123,64,0.08)",
  },
  /** Surface palette — mirrors --p-ink-* / --text-* so the global-error
      boundary and other CSS-blind surfaces match the rest of the kit. */
  surface: {
    bg: "#010102",                  // deepest ink, mirrors --p-ink-950
    bgLight: "#FFFFFF",             // light-mode background
    fg: "#F1F1F5",                  // primary text dark mode, mirrors --text-primary
    fgMuted: "#A3A4AB",             // secondary text, mirrors --text-secondary
    fgDim: "#515259",               // tertiary text, mirrors --text-muted-ui
    border: "rgba(255,255,255,0.08)",  // dark-mode hairline
    overlay: "rgba(255,255,255,0.06)", // dark-mode raised surface
  },
  /** Status palette — used inside global-error for the error icon panel. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
