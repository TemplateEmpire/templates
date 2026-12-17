/**
 * Leasemoor — PropTech Design Tokens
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
// BRAND — sRGB hex equivalents of the OKLCH primitives in globals.css.
//
// When forking to a new kit: change globals.css OKLCH primitives, then
// regenerate the hexes below via https://oklch.com.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex derived from --brand-accent oklch(0.72 0.12 225) — canonical
        Sky Blue brand. Static-export surfaces (opengraph-image, global-error)
        can't read CSS custom properties, so we ship a fixed hex here.
        Exact pixel match against OKLCH varies by colour-space pipeline;
        treat this as the sRGB rendering used by build-time
        OG composition. When rebranding, regenerate via oklch.com. */
    accent: "#39B4DD",
    /** Foreground (text/icon) colour for surfaces painted with `accent`.
        Mirrors `--color-primary-foreground` in globals.css — a near-black
        sourced from the dark cool-ink end of the palette
        (`oklch(0.10 0.01 220)`, very close in luminance to
        `--bg-deep oklch(0.09 0.008 210)`). Hex below is the sRGB
        rendering of that token. Use whenever an inline style sets
        `background: BRAND.primary.accent` so the contrast pair stays
        consistent with the rest of the kit and is rebrand-aware in a
        single edit. */
    foreground: "#010405",
    /** Same colour as 32-char rgba components (glow string format: `r, g, b`). */
    accentRgb: "57, 180, 221",
    /** Hover state — matches --brand-accent-hover oklch(0.60 0.13 225). */
    hover: "#008FBA",
    /** Glow / outer shadow alpha. */
    glow: "rgba(57,180,221,0.2)",
    /** Subtle background tint. */
    muted: "rgba(57,180,221,0.12)",
  },
  /** Surface palette — mirrors --bg-deep / --text-* so static-export
      surfaces that cannot read CSS custom properties (opengraph-image,
      global-error) match the rest of the kit. */
  surface: {
    bg: "#010303",                  // dark-mode background, mirrors --bg-deep oklch(0.09 0.008 210)
    bgLight: "#F1F6F7",             // light-mode background, mirrors --bg-deep html.light
    fg: "#F0EEEB",                  // primary text, mirrors --text-primary
    fgMuted: "#928F88",             // secondary text, mirrors --text-secondary
    fgDim: "#6B6864",               // tertiary text, mirrors --text-tertiary
    border: "rgba(255,255,255,0.08)",  // dark-mode hairline
    overlay: "rgba(255,255,255,0.06)", // dark-mode raised surface
  },
  /** Status palette. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
