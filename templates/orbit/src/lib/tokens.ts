/**
 * Orbit Orbit — Project Management — Design Tokens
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
// Non-CSS fallback palette — used by contexts that cannot read CSS custom
// properties (Three.js, Canvas, raw WebGL, server-rendered OG images, the
// global-error boundary).
//
// SINGLE SOURCE OF TRUTH for brand-coloured hex literals. Import BRAND from
// this file rather than typing hexes by hand. Keep in sync with globals.css.
//
// Orbit Orbit palette (Steel Cyan, hue 205°):
//   --p-accent-400  oklch(0.70 0.11 205) ≈ #2CB2BF (canonical brand-accent;
//                                                   matches --brand-accent for
//                                                   WCAG AA on --bg-deep)
//   --brand-accent-hover oklch(0.52 0.11 205) ≈ #007A87 (hover on solid fills)
//   --p-accent-600  oklch(0.46 0.10 205) ≈ #006772 (solid white-text fills)
//   --bg-deep       oklch(0.08 0.015 190) ≈ #000202 (near-black w/ cyan tint)
//   --text-primary  oklch(0.95 0.005 190) ≈ #EBF0EF
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --brand-accent (which resolves to --p-accent-400
        L 0.70 — required for WCAG AA 4.5:1 on the --bg-deep background). */
    accent: "#2CB2BF",
    /** Foreground (text/icon) colour for surfaces painted with `accent`.
        Matches --bg-deep so the kit's `bg-(--brand-accent) text-(--bg-deep)`
        Button contrast pair is preserved on inline-styled surfaces. */
    foreground: "#000202",
    /** Same colour as 32-char rgba components (magic-bento glow string format: `r, g, b`). */
    accentRgb: "44, 178, 191",
    /** Hover state — matches --brand-accent-hover (L 0.52). */
    hover: "#007A87",
    /** Glow / outer shadow alpha. */
    glow: "rgba(44,178,191,0.2)",
    /** Subtle background tint — alpha mirrors --brand-accent-subtle (0.10) in globals.css. */
    muted: "rgba(44,178,191,0.10)",
  },
  /** Surface palette mirroring --bg-* / --text-* so contexts without CSS
      custom properties (OG image, global-error) match the rest of the kit. */
  surface: {
    bg: "#000202",                     // mirrors --bg-deep
    bgLight: "#FFFFFF",                // light-mode background
    fg: "#EBF0EF",                     // mirrors --text-primary
    fgMuted: "#99A09F",                // mirrors --text-secondary (hue 190 neutral)
    fgDim: "#5E6564",                  // mirrors --text-tertiary (hue 190 neutral)
    border: "rgba(255,255,255,0.08)",  // dark-mode hairline
    overlay: "rgba(255,255,255,0.06)", // dark-mode raised surface
  },
  /** Status palette. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
