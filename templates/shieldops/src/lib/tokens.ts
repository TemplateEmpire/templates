/**
 * ShieldOps Design Tokens
 *
 * JavaScript-side reference for design values.
 * CSS variables (for Tailwind) live in globals.css.
 * Use these in Motion (motion/react) and inline style props.
 */

// ---------------------------------------------------------------------------
// Easing Curves
// ---------------------------------------------------------------------------

export const EASE = {
  // Smooth, elegant. For hero sections, cards, sections entering.
  outExpo: [0.22, 1, 0.36, 1] as const,
  // Quick out. For interactive elements, hover states.
  outQuint: [0.16, 1, 0.3, 1] as const,
  // Gentle, for fades.
  outCubic: [0.33, 1, 0.68, 1] as const,
  // Standard in-out.
  inOutCubic: [0.65, 0, 0.35, 1] as const,
  // Big bounce. For dramatic reveals.
  spring: [0.34, 1.56, 0.64, 1] as const,
} as const;

export type EaseName = keyof typeof EASE;

// ---------------------------------------------------------------------------
// Duration (seconds — for Motion (motion/react))
// ---------------------------------------------------------------------------

export const DURATION = {
  instant: 0.1,
  fast: 0.2,
  base: 0.35,
  smooth: 0.6,
  slow: 0.8,
  dramatic: 1.1,
} as const;

export type DurationName = keyof typeof DURATION;

// ---------------------------------------------------------------------------
// Stagger
// ---------------------------------------------------------------------------

export const STAGGER = {
  tight: 0.04,
  base: 0.08,
  loose: 0.12,
} as const;

// ---------------------------------------------------------------------------
// Motion Offsets (px — for y/x translate in Framer)
// ---------------------------------------------------------------------------

export const OFFSET = {
  subtle: 12,
  base: 24,
  medium: 40,
  large: 64,
  hero: 80,
} as const;

// ---------------------------------------------------------------------------
// Z-Index Scale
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
// Breakpoints (px — mirrors Tailwind defaults)
// ---------------------------------------------------------------------------

export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

export const LAYOUT = {
  maxWidth: "1280px",
  maxWidthNarrow: "768px",
  maxWidthWide: "1440px",
  headerHeight: "64px",
  sectionPaddingY: "96px",
  sectionPaddingYMobile: "64px",
} as const;

// ---------------------------------------------------------------------------
// Blur Levels (for glass effects)
// ---------------------------------------------------------------------------

export const BLUR = {
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "20px",
} as const;

// ---------------------------------------------------------------------------
// Non-CSS fallback palette — used by next/og's ImageResponse (which
// composes a PNG at build time and cannot read CSS custom properties),
// Three.js / Canvas materials, and the global-error boundary.
//
// SINGLE SOURCE OF TRUTH for brand-coloured hex literals in this kit.
// Anywhere a component needs a literal hex (because it cannot read
// var(--brand-accent)), import BRAND from this file rather than typing
// the hex by hand. Keep in sync with globals.css `--p-accent-*` and
// `--p-ink-*` primitives.
//
// ShieldOps — acid-green hue band (145°):
//   --p-accent-400 oklch(0.78 0.22 145) ≈ #3CDA52 (hover / dark-mode primary)
//   --p-accent-500 oklch(0.68 0.20 145) ≈ #26B63D (mid)
//   --p-accent-600 oklch(0.55 0.18 145) ≈ #008B1D (canonical brand / accent)
//   --p-accent-700 oklch(0.45 0.16 145) ≈ #006A04 (light-mode primary)
//   --p-ink-1000   oklch(0.080 0.010 130) ≈ #010201 (page bg)
//   --p-ink-950    oklch(0.115 0.010 130) ≈ #040603 (card / surface-1)
//
// When forking to a new kit: change globals.css OKLCH primitives, then
// regenerate the hexes below via https://oklch.com.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --p-accent-400 (dark-mode `--primary`).
     *  Dark-mode is the canonical surface for the og:image. */
    accent: "#3CDA52",
    /** Foreground (text/icon) colour for surfaces painted with `accent` —
     *  resolves to `--p-ink-1000` (matches `--primary-foreground` in
     *  dark mode). */
    foreground: "#010201",
    /** Same colour as accent in "r, g, b" rgba-string format. */
    accentRgb: "60, 218, 82",
    /** Hover state — matches --p-accent-500. */
    hover: "#26B63D",
    /** Glow / outer shadow alpha. */
    glow: "rgba(60,218,82,0.2)",
    /** Subtle background tint — used for og:image radial gradient. */
    muted: "rgba(60,218,82,0.12)",
  },
  /** Surface palette — mirrors --p-ink-* / --text-* so non-CSS
   *  contexts (next/og, global-error, Three.js) match the rest of the
   *  kit on a single-file rebrand edit. */
  surface: {
    bg: "#010201",                        // page bg, mirrors --p-ink-1000
    bgLight: "#FFFFFF",                   // light-mode background
    fg: "#F5F1EA",                        // primary text on dark surfaces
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

// ---------------------------------------------------------------------------
// WebGL / Canvas colour triples (0–1 per channel)
//
// Raw-WebGL shaders (e.g. <AmbientGlow>) take `vec3` uniforms in the 0–1
// range, not CSS strings, so they cannot read var(--brand-accent). This
// derives the brand-accent glow triple from BRAND.primary.accentRgb — the
// SINGLE SOURCE OF TRUTH for the kit's hex — so a rebrand of that one value
// cascades to every ambient glow. ShieldOps acid-green: 60/255, 218/255,
// 82/255 ≈ [0.235, 0.855, 0.322].
// ---------------------------------------------------------------------------
const rgbStringToUnit = (rgb: string): [number, number, number] => {
  const parts = rgb.split(",").map((n) => Number(n.trim()) / 255);
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
};

export const WEBGL = {
  /** Brand acid-green glow colour for raw-WebGL shaders, derived from
   *  BRAND.primary.accentRgb (60, 218, 82). */
  ambientBrand: rgbStringToUnit(BRAND.primary.accentRgb),
} as const;
