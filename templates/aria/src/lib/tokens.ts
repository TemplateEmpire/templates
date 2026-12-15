/**
 * Aria Design Tokens: AI SaaS Landing Page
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
// Non-CSS fallback palettes: used by Three.js, Canvas, and contexts that
// cannot read CSS custom properties. Keep in sync with globals.css tokens.
// To convert OKLCH → hex: https://oklch.com
// ---------------------------------------------------------------------------
export const BRAND = {
  amber: {
    accent: "#D4A055",
    glow: "rgba(212,160,85,0.2)",
    muted: "rgba(212,160,85,0.08)",
    /** Comma-separated RGB for any legacy rgba() string interpolation. */
    rgb: "212, 160, 85",
  },
  teal: {
    accent: "#2DD4BF",
    glow: "rgba(45,212,191,0.2)",
    muted: "rgba(45,212,191,0.08)",
    rgb: "45, 212, 191",
  },
  rose: {
    accent: "#F43F5E",
    glow: "rgba(244,63,94,0.2)",
    muted: "rgba(244,63,94,0.08)",
    rgb: "244, 63, 94",
  },
} as const;

function rgbStringToWebGLTuple(rgb: string): [number, number, number] {
  const [red = 0, green = 0, blue = 0] = rgb.split(",").map((part) => Number(part.trim()) / 255);
  return [
    Number(red.toFixed(3)),
    Number(green.toFixed(3)),
    Number(blue.toFixed(3)),
  ];
}

export const WEBGL = {
  /* BRAND.amber.rgb converted to shader RGB. */
  ambientBrand: rgbStringToWebGLTuple(BRAND.amber.rgb),
  /* oklch(0.704 0.191 22.216): dark-mode --destructive in shader RGB. */
  ambientDestructive: [0.855, 0.373, 0.337] as [number, number, number],
  /* oklch(0.060 0.008 60) ~ kit dark background (--p-ink-950). */
  darkBackground: [0.009, 0.008, 0.006] as [number, number, number],
} as const;

export const VIEWPORT_THEME = {
  /* Hex mirrors for globals.css root backgrounds used by Next metadata. */
  dark: "#020201",
  light: "#f8f6f1",
} as const;

export const ERROR_FALLBACK = {
  /*
   * Hex/RGBA mirrors for src/app/global-error.tsx, which renders without the
   * root layout and cannot rely on CSS custom properties being available.
   */
  background: VIEWPORT_THEME.dark,
  text: "#f8f6f1",
  textMuted: "#a7a29a",
  textSubtle: "#746f66",
  codeBackground: "rgba(248,246,241,0.08)",
  brandAccent: BRAND.amber.accent,
  brandForeground: "#1f1308",
  severityError: "#e65f5f",
  severityErrorBorder: "rgba(230,95,95,0.24)",
  severityErrorSurface: "rgba(230,95,95,0.10)",
} as const;
