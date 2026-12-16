/**
 * Tendholt Design Tokens — Sage/Moss Green (hue 130°)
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
// and the magic-bento glow rgba string.
//
// SINGLE SOURCE OF TRUTH for brand-coloured hex literals. Anywhere a
// component needs a literal hex (because it cannot read var(--brand-accent)),
// import BRAND from this file rather than typing the hex by hand. Keep in
// sync with globals.css `--p-accent-*` primitives.
//
// Tendholt values — sage/moss green palette:
//   --p-accent-500 oklch(0.76 0.175 130) ≈ #72B878 (hover/glow)
//   --p-accent-600 oklch(0.68 0.16 130)  ≈ #5E9E64 (brand)
//   --p-accent-700 oklch(0.58 0.165 130) ≈ #4D8754 (pressed/border)
//   --p-ink-950    oklch(0.060 0.008 115) ≈ #0D110E (near-black olive)
//
// Regenerate hex values via https://oklch.com when changing tokens.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-600 (brand). */
    accent: "#5E9E64",
    /** Foreground colour for surfaces painted with `accent` — sourced from --p-ink-950. */
    foreground: "#0D110E",
    /** Same colour as rgba components (magic-bento glow string format: `r, g, b`). */
    accentRgb: "94, 158, 100",
    /** Hover state — matches --p-accent-500. */
    hover: "#72B878",
    /** Glow / outer shadow alpha. */
    glow: "rgba(94,158,100,0.2)",
    /** Subtle background tint. */
    muted: "rgba(94,158,100,0.08)",
  },
  /** AmbientGlow runtime values — drives the opaque-shader hero/section
      ambient. The shader uniforms expect normalised 0-1 RGB triples, so
      these are baked here once and imported by every section.

      Colour-match calibration:
      The shader does `mix(u_bg, u_color, intensity)` where `u_bg` is
      near-black olive. With a moderate intensity (~0.55) and the
      brand RGB as `u_color`, the centre pixel only reads as
      ~55% colour + 45% near-black — that lands at roughly `#416744`,
      visibly darker and more muted than the brand sage. To make the
      centre RENDER as the brand sage, `glowColor` is pushed
      perceptually brighter than the `--brand-accent`. The
      mix-with-bg pulls it back down to the brand value at the centre.

      - `glowColor`: bright sage `[0.60, 0.95, 0.55]` ≈ `#99F28C` raw.
        Mixed with `glowBg` at hero intensity 0.65, the centre lands
        around `#659F5D` — close to the `#5E9E64` brand sage.
      - `glowBg`: matches `--bg-deep` (oklch 0.060 0.008 115). The
        shader owns the section bg paint, so this MUST visually match
        the page's CSS bg-deep — otherwise the canvas edges read as a
        tonal seam against the rest of the page. */
  glow: {
    glowColor: [0.60, 0.95, 0.55] as [number, number, number],
    glowBg:    [0.024, 0.025, 0.021] as [number, number, number],
  },
  /** Surface palette for the global-error boundary — mirrors --p-ink-* /
      --p-text-* so the crash screen matches the rest of the kit. */
  surface: {
    bg: "#0D110E",                  // near-black olive, mirrors --p-ink-950
    bgLight: "#FFFFFF",             // light-mode background
    fg: "#F2F5F2",                  // primary text, near-white with green cast
    fgMuted: "#8898A8",             // secondary text, muted
    fgDim: "#607060",               // tertiary text, dim
    border: "rgba(255,255,255,0.08)",  // dark-mode hairline
    overlay: "rgba(255,255,255,0.06)", // dark-mode raised surface
  },
  /** Status palette — used inside global-error for the error icon panel. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
