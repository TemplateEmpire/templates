/**
 * Locale Design Tokens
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
// global-error boundary (where CSS custom properties are unavailable),
// and glow strings built in JavaScript.
//
// SINGLE SOURCE OF TRUTH for brand-coloured hex literals. Anywhere a
// component needs a literal hex (because it cannot read var(--brand-accent)),
// import BRAND from this file rather than typing the hex by hand. Keep in
// sync with globals.css `--p-accent-*` primitives.
//
// Locale palette (hue 22° warm tangerine):
//   --p-accent-600 oklch(0.72 0.19 22)  ≈ #E5803F (canonical brand)
//   --p-accent-500 oklch(0.78 0.175 22) ≈ #F09850 (hover/glow)
//   --p-accent-700 oklch(0.58 0.17 22)  ≈ #C66520 (pressed/border)
//   --p-ink-950    oklch(0.060 0.008 7) ≈ #100A09 (near-black warm bg)
//
// Regenerate hexes via https://oklch.com if you change OKLCH values.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-600 (canonical brand). */
    accent: "#E5803F",
    /** Same colour as rgba components (`r, g, b`). */
    accentRgb: "229, 128, 63",
    /** Hover state — matches --p-accent-500. */
    hover: "#F09850",
    /** Foreground (text/icon) colour for content placed on the accent background.
        Resolves the same value as `--color-primary-foreground` in globals.css
        (which is `var(--bg-deep)` — dark text on warm tangerine). Hex sourced
        from `--p-ink-950` (the same value `BRAND.surface.bg` reads). */
    foreground: "#100A09",
    /** Glow / outer shadow alpha. */
    glow: "rgba(229,128,63,0.2)",
    /** Subtle background tint. */
    muted: "rgba(229,128,63,0.08)",
  },
  /** Surface palette for the global-error boundary — mirrors --p-ink-* /
      --p-text-* so the crash screen matches the rest of the kit. */
  surface: {
    bg: "#100A09",                   // near-black warm tangerine, mirrors --p-ink-950
    bgLight: "#FFFFFF",              // light-mode background
    fg: "#F4EDE5",                   // primary text, mirrors --p-text-50 dark
    fgMuted: "#A89890",              // secondary text
    fgDim: "#7A6A60",                // tertiary text
    border: "rgba(255,255,255,0.08)",
    overlay: "rgba(255,255,255,0.06)",
  },
  /** Status palette — used inside global-error for the error icon panel. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
