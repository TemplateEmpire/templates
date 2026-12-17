/**
 * Casewold Design Tokens
 */

/**
 * Static colour tokens for contexts that cannot read CSS custom properties
 * (Three.js materials, Canvas contexts, server-side rendering).
 *
 * These MUST be kept in sync with the OKLCH primitives in globals.css.
 * If you change the brand colour in globals.css, update these hex values too.
 *
 * To convert OKLCH to hex: https://oklch.com
 */

// ---------------------------------------------------------------------------
// Easing Curves (for Motion (motion/react))
// ---------------------------------------------------------------------------
export const EASE = {
  outExpo: [0.22, 1, 0.36, 1] as const,
  outQuint: [0.16, 1, 0.3, 1] as const,
  outCubic: [0.33, 1, 0.68, 1] as const,
  inOutCubic: [0.65, 0, 0.35, 1] as const,
  spring: [0.34, 1.56, 0.64, 1] as const,
} as const;

// ---------------------------------------------------------------------------
// Duration (seconds)
// ---------------------------------------------------------------------------
export const DURATION = {
  instant: 0.1,
  fast: 0.2,
  base: 0.35,
  smooth: 0.6,
  slow: 0.8,
  dramatic: 1.1,
} as const;

// ---------------------------------------------------------------------------
// Stagger
// ---------------------------------------------------------------------------
export const STAGGER = {
  tight: 0.04,
  base: 0.08,
  loose: 0.12,
} as const;

// ---------------------------------------------------------------------------
// Motion Offsets (px)
// ---------------------------------------------------------------------------
export const OFFSET = {
  subtle: 12,
  base: 24,
  medium: 40,
  large: 64,
  hero: 80,
} as const;

// ---------------------------------------------------------------------------
// Z-Index
// ---------------------------------------------------------------------------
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
// global-error boundary (where CSS custom properties are unavailable).
//
// SINGLE SOURCE OF TRUTH for brand-coloured hex literals.
// Keep in sync with globals.css `--p-accent-*` primitives.
//
// Casewold palette (hue 345° claret/wine — accent hue):
//   --p-accent-600 oklch(0.44 0.105 345) ≈ #7A3860 (brand)
//   --p-accent-500 oklch(0.57 0.095 345) ≈ #9F6084 (hover/glow)
//   --p-accent-700 oklch(0.36 0.10 345)  ≈ #602349 (pressed/border)
//   --p-ink-950    oklch(0.060 0.008 5)  ≈ #100A0C (near-black wine bg)
//
// Regenerate hexes via https://oklch.com if you change OKLCH values.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-600 (brand). */
    accent: "#7A3860",
    /** Same colour as rgba components (magic-bento glow string format: `r, g, b`). */
    accentRgb: "122, 56, 96",
    /** Hover state — matches --p-accent-500. */
    hover: "#9F6084",
    /** Foreground (text/icon) colour for content placed on the accent background. */
    foreground: "#FFFFFF",
    /** Glow / outer shadow alpha. */
    glow: "rgba(122,56,96,0.2)",
    /** Subtle background tint. */
    muted: "rgba(122,56,96,0.08)",
  },
  /** Surface palette for the global-error boundary — mirrors --p-ink-* /
      --p-text-* so the crash screen matches the rest of the kit. */
  surface: {
    bg: "#100A0C",                   // near-black wine, mirrors --p-ink-950
    bgLight: "#FFFFFF",              // light-mode background
    fg: "#F4EEF0",                   // primary text, mirrors --p-text-50 dark
    fgMuted: "#9B8F93",              // secondary text
    fgDim: "#6B5F63",                // tertiary text
    border: "rgba(255,255,255,0.08)",
    overlay: "rgba(255,255,255,0.06)",
  },
  /** Status palette — used inside global-error for the error icon panel. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
