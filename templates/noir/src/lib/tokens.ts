/**
 * Noir — Luxury E-commerce Design Tokens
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

export const NOIR_STAGE_COLORS = {
  gem: {
    champagne: "#e8dcc8",
    ivory: "#f0ece4",
    rose: "#e4d0c8",
    obsidian: "#c8c0b4",
  },
  dust: "#d4c5a0",
  keyLight: "#f0e6d0",
  fillLight: "#c0c4d0",
  rimLight: "#d4a574",
  ambientLight: "#e8dcc8",
} as const;

// ---------------------------------------------------------------------------
// Non-CSS fallback palette — used by next/og's ImageResponse (which
// composes a PNG at build time and cannot read CSS custom properties)
// and Three.js / Canvas materials. The global-error boundary currently
// hardcodes its own literals (CSS vars aren't available when the root
// layout itself crashes); BRAND is the intended home if you ever wire
// it through there.
//
// SINGLE SOURCE OF TRUTH for brand-coloured hex literals in this kit.
// Anywhere a component needs a literal hex (because it cannot read
// var(--brand-accent)), import BRAND from this file rather than typing
// the hex by hand. Keep in sync with globals.css `--p-accent-*` and the
// luxury ink surface tokens (`--bg-deep`, `--text-primary`).
//
// Noir — champagne hue band (92°), warm-ink surface (hue 77°):
//   --p-accent-400 oklch(0.78 0.04 92) ≈ #C0B79B (lighter champagne / hover)
//   --p-accent-500 oklch(0.65 0.04 92) ≈ #988F74 (champagne — dark-mode --brand-accent)
//   --p-accent-600 oklch(0.50 0.03 92) ≈ #696350 (light-mode --brand-accent)
//   --p-accent-700 oklch(0.40 0.03 92) ≈ #4D4735 (deepest champagne)
//   --bg-deep      oklch(0.14 0.01 77) ≈ #0B0905 (page bg — warm near-black)
//   --text-primary oklch(0.96 0.008 77) ≈ #F5F1EC (primary text on dark)
//   --brand-foreground oklch(0.985 0.004 77) ≈ #FCFAF7 (ink on champagne)
//
// When forking to a new kit: change globals.css OKLCH primitives, then
// regenerate the hexes below via https://oklch.com.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-500 (dark-mode `--brand-accent`).
     *  Dark-mode is the surface for the og:image. */
    accent: "#988F74",
    /** Foreground (text/icon) colour for surfaces painted with `accent` —
     *  resolves to `--brand-foreground` (warm off-white on champagne). */
    foreground: "#FCFAF7",
    /** Same colour as accent in "r, g, b" rgba-string format. */
    accentRgb: "152, 143, 116",
    /** Hover state — matches --p-accent-400. */
    hover: "#C0B79B",
    /** Glow / outer shadow alpha. */
    glow: "rgba(152,143,116,0.2)",
    /** Subtle background tint — used for og:image radial gradient. */
    muted: "rgba(152,143,116,0.12)",
  },
  /** Surface palette — derived from the ink surface tokens in
   *  globals.css (`--bg-deep`, `--text-primary`) so non-CSS contexts
   *  (next/og, Three.js) match the rest of the kit on a single-file
   *  rebrand edit. Secondary text + hairlines are best-effort
   *  approximations used in PNG composition only; the live UI reads
   *  the CSS tokens directly. */
  surface: {
    bg: "#0B0905",                        // page bg, mirrors --bg-deep
    bgLight: "#FFFFFF",                   // light-mode background
    fg: "#F5F1EC",                        // primary text on dark, mirrors --text-primary
    fgMuted: "#9898B8",                   // secondary text
    fgDim: "#6060A0",                     // tertiary text
    border: "rgba(255,255,255,0.08)",     // dark-mode hairline
    overlay: "rgba(255,255,255,0.06)",    // dark-mode raised surface
  },
  /** Status palette — used inside global-error for the error icon panel. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
