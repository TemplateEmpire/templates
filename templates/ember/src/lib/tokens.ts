/**
 * Ember — Marketing Design Tokens
 *
 * CSS variables live in globals.css (the canonical source for colour).
 * Use these JS constants in Motion, GSAP, and inline style props — and
 * BRAND below for the literal-hex contexts that genuinely cannot read CSS
 * custom properties (build-time OG image, SSR error pages, WebGL shaders).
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

/**
 * Non-CSS fallback palette — available for Three.js, Canvas, raw WebGL,
 * global-error / SSR contexts (where CSS custom properties are
 * unavailable), and the build-time opengraph-image.
 *
 * SINGLE SOURCE OF TRUTH for brand-coloured hex literals. Anywhere a
 * component needs a literal hex (because it cannot read `var(--primary)`),
 * import BRAND from this file rather than typing the hex by hand. Keep in
 * sync with globals.css `--p-accent-*` primitives.
 *
 * Default values mirror Ember's "Ember" coral palette (hue 22° — true
 * coral/red; was hue 5° pink before the 2026-05-29 re-hue):
 *   --p-accent-400 oklch(0.70 0.17 22) ≈ #f66c6d (dark-mode primary)
 *   --p-accent-500 oklch(0.60 0.17 22) ≈ #d24c50 (mid coral — "ember")
 *   --p-accent-600 oklch(0.48 0.16 22) ≈ #a52932 (light-mode primary)
 *
 * When forking to a new kit: change globals.css OKLCH primitives, then
 * regenerate the hexes below via https://oklch.com.
 */
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-400 (dark-mode primary, the visible coral on OG). */
    accent: "#f66c6d",
    /** Foreground for surfaces painted with `accent`. Pure white reads
        cleanly on the warm coral and matches the `Try Again` button
        family across error boundaries. */
    foreground: "#ffffff",
    /** RGB triplet for use inside `rgba(…)` strings. */
    accentRgb: "246, 108, 109",
    /** Hover state — slightly brighter coral. */
    hover: "#ff8282",
    /** Glow / outer shadow alpha. */
    glow: "rgba(246,108,109,0.2)",
    /** Subtle background tint — used for radial-gradient focal glow. */
    muted: "rgba(246,108,109,0.18)",
  },
  /** Surface palette available for global-error / SSR contexts and the
      og:image — mirrors the dark-mode `--bg` / `--fg` /
      `--text-secondary` cascade so build-time surfaces match the rest
      of the kit. */
  surface: {
    bg: "#0e0606",                    // deep warm ink, mirrors viewport themeColor (dark)
    bgLight: "#ffffff",               // light-mode background
    fg: "#f0e8e8",                    // primary text on dark canvas
    fgMuted: "#a89898",               // secondary text, neutral-warm grey
    fgDim: "#7a6a6a",                 // tertiary text, dim
    border: "rgba(255,255,255,0.08)", // dark-mode hairline
    overlay: "rgba(255,255,255,0.06)",// dark-mode raised surface
  },
  /** Status palette — available for global-error / SSR error-icon surfaces. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
