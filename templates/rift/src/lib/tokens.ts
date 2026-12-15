/**
 * Rift design tokens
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
// Rift values mirror the electric-indigo gaming palette:
//   --p-accent-500 oklch(0.78 0.22 284) ≈ #9F7AEA (hover/glow)
//   --p-accent-600 oklch(0.68 0.26 284) ≈ #7C3AED (canonical brand)
//   --p-accent-700 oklch(0.45 0.18 284) ≈ #5B21B6 (pressed/border, text-on-light)
//   --p-ink-950    oklch(0.050 0.010 284) ≈ #0A0814 (deep-space indigo-black)
//
// When forking to a new kit: change globals.css OKLCH primitives, then
// regenerate the hexes below via https://oklch.com.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-600 (electric indigo, canonical brand). */
    accent: "#7C3AED",
    /** Foreground (text/icon) colour for surfaces painted with `accent`.
        Resolves the same value as `--color-primary-foreground` in
        globals.css (which is `var(--bg-deep)` — deep-space dark text on
        the indigo accent). Hex sourced from `--p-ink-950` (same value
        `BRAND.surface.bg` reads). Use whenever an inline style sets
        `background: BRAND.primary.accent` so the contrast pair stays
        consistent with the rest of the kit and is rebrand-aware in a
        single edit. */
    foreground: "#0A0814",
    /** Same colour as comma-separated rgb components (`r, g, b`). */
    accentRgb: "124, 58, 237",
    /** Hover state — matches --p-accent-500. */
    hover: "#9F7AEA",
    /** Glow / outer shadow alpha. */
    glow: "rgba(124,58,237,0.2)",
    /** Subtle background tint. */
    muted: "rgba(124,58,237,0.08)",
  },
  /** Surface palette for the global-error boundary — mirrors --p-ink-* /
      --p-text-* so the crash screen matches the rest of the kit. The full
      set is here so global-error.tsx can drop every hardcoded grey hex
      and read from BRAND alone, making rebrand a single-file edit. */
  surface: {
    bg: "#0A0814",                  // deep-space indigo-black, mirrors --p-ink-950
    bgLight: "#FFFFFF",             // light-mode background, mirrors --p-zinc-50
    fg: "#F0EFF5",                  // primary text, cool near-white indigo tint
    fgMuted: "#B5B3C5",             // secondary text, indigo-grey
    fgDim: "#7A7896",               // tertiary text, deeper indigo-grey
    border: "rgba(255,255,255,0.08)",  // dark-mode hairline
    overlay: "rgba(255,255,255,0.06)", // dark-mode raised surface
  },
  /** Status palette — used inside global-error for the error icon panel. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
