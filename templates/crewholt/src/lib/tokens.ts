/**
 * Crewholt — HR / PeopleOps Design Tokens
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

export const SCENE_COLORS = {
  // sRGB hex equivalent of oklch(0.48 0.12 332) — THREE.Color cannot parse oklch()
  // strings, so the value must be a hex literal. Matches --p-accent-600 /
  // --brand-rose (brand rose); the nodes palette is defined below.
  line: "#83417b",
  nodes: ["#c74b8f", "#ba5ca0", "#d06b7e", "#9b5eb8", "#c95f94", "#a8658a"] as const,
} as const;

// ---------------------------------------------------------------------------
// Non-CSS fallback palette — used by contexts that cannot read CSS custom
// properties: the global-error boundary (where globals.css is unavailable)
// and `opengraph-image.tsx` (rendered at build time by next/og's Satori,
// which does not resolve CSS vars).
//
// SINGLE SOURCE OF TRUTH for brand-coloured hex literals. Anywhere a
// component needs a literal hex (because it cannot read var(--brand-rose)),
// import BRAND from this file rather than typing the hex by hand. Keep in
// sync with globals.css `--p-accent-*` primitives.
//
// Default values mirror Crewholt's warm-rose palette (hue 332°):
//   --p-accent-600 oklch(0.48 0.12 332) ≈ #83417B (brand / --brand-rose)
//   --p-accent-500 oklch(0.60 0.14 332) ≈ #AF5DA5 (hover)
//   --p-accent-700 oklch(0.38 0.10 332) ≈ #602B5A (pressed)
//   --bg-base dark oklch(0.11 0.015 317) ≈ #060307 (dark-mode page bg)
//   --text-primary dark oklch(0.94 0.008 317) ≈ #EDEAEF (dark-mode text)
//
// When rebranding: change globals.css OKLCH primitives, then update the
// hexes below via https://oklch.com.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --brand-rose / --p-accent-600 (rose). */
    accent: "#83417B",
    /** Foreground (text/icon) colour for surfaces painted with `accent`.
        Pure white reads cleanly on the L=0.48 rose accent — dark text
        would fall below AA contrast. */
    foreground: "#FFFFFF",
    /** Comma-separated `r, g, b` triplet used to build `rgba(...)` strings. */
    accentRgb: "131, 65, 123",
    /** Hover state — matches --p-accent-500. */
    hover: "#AF5DA5",
    /** Glow / outer shadow alpha. */
    glow: "rgba(131,65,123,0.2)",
    /** Subtle background tint — used for radial-gradient focal glow. */
    muted: "rgba(131,65,123,0.18)",
  },
  /** Surface palette for the global-error boundary and og:image — mirrors
      the dark-mode `--bg-base` / `--text-primary` cascade so build-time
      surfaces match the rest of the kit. */
  surface: {
    bg: "#060307",                  // deep wine-ink, mirrors --bg-base dark
    bgLight: "#F9F8FA",             // light-mode background, mirrors --bg-base light
    fg: "#EDEAEF",                  // primary text, mirrors --text-primary dark
    fgMuted: "#9898B8",             // secondary text, neutral-cool grey
    fgDim: "#6060A0",               // tertiary text, dim
    border: "rgba(255,255,255,0.08)",  // dark-mode hairline
    overlay: "rgba(255,255,255,0.06)", // dark-mode raised surface
  },
  /** Status palette — used inside global-error for the error icon panel. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
