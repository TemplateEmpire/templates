/**
 * Forge Design Tokens — Developer Platform / DevTools Kit
 *
 * CSS variables live in globals.css.
 * Use these in Motion (motion/react), GSAP, and inline style props.
 */

// ---------------------------------------------------------------------------
// Easing Curves
// ---------------------------------------------------------------------------

export const EASE = {
  outExpo: [0.22, 1, 0.36, 1] as const,
  outQuint: [0.16, 1, 0.3, 1] as const,
  outCubic: [0.33, 1, 0.68, 1] as const,
  inOutCubic: [0.65, 0, 0.35, 1] as const,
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
  commandPalette: 500,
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
  headerHeight: "56px",
  sidebarWidth: "240px",
  sidebarCollapsedWidth: "56px",
  sectionPaddingY: "96px",
  sectionPaddingYMobile: "64px",
} as const;

// ---------------------------------------------------------------------------
// Blur Levels
// ---------------------------------------------------------------------------

export const BLUR = {
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "20px",
} as const;

// ---------------------------------------------------------------------------
// Forge Brand Colors — ember orange (matches globals.css --p-accent-500)
// Keep these hex values in sync with --p-accent-500 in globals.css. The CSS
// variable is the source of truth; this TS mirror exists for contexts that
// cannot read CSS custom properties (WebGL, Canvas, inline email templates).
// ---------------------------------------------------------------------------

export const BRAND = {
  ember: {
    // Derived from CSS: --p-accent-500: oklch(0.62 0.17 30)
    accent: "#d95544",
    // Derived from CSS: --p-accent-400: oklch(0.72 0.17 30)
    hover: "#fd7562",
    glow: "rgba(217, 85, 68, 0.15)",
    glowStrong: "rgba(217, 85, 68, 0.3)",
    muted: "rgba(217, 85, 68, 0.08)",
    accentFade: "#d9554433", // 20% alpha — for OG gradient fills
  },
} as const;

/* Base surface colours as hex fallbacks — mirrors the --p-ink-* CSS
   primitives in globals.css. Used by WebGL / Canvas layers
   that cannot read CSS custom properties at draw time. Keep in sync
   when rebranding the dark-theme palette. */
export const SURFACE = {
  deep: "#110d0c", // --p-ink-1000
  lightDeep: "#ffffff", // html.light --bg-deep / browser theme-color fallback
  surface: "#161211", // --p-ink-950
  elevated: "#1c1716", // --p-ink-900
  text: "#f5efec", // --p-sand-50 — foreground for OG/icon generators
  buttonText: "#110d0c",
} as const;

// RGB shader fallbacks for WebGL contexts that cannot read CSS vars.
export const WEBGL_RGB = {
  ambientGlow: [0.58, 0.36, 0.03] as [number, number, number],
  bgPrimary: [0.012, 0.011, 0.01] as [number, number, number],
} as const;

export const GLOBAL_ERROR = {
  accent: "#f87171",
  border: "rgba(239,68,68,0.2)",
  background: "rgba(239,68,68,0.08)",
  muted: "#a89a95",
  dim: "#6b5f5b",
  codeBackground: "rgba(255,255,255,0.06)",
} as const;

// ---------------------------------------------------------------------------
// Status Colors (for badges, alerts)
// --status-info resolves to ember in globals.css; keep this TS mirror aligned.
// ---------------------------------------------------------------------------

export const STATUS = {
  success: "var(--status-success)",
  warning: "var(--status-warning)",
  error: "var(--status-error)",
  info: "var(--brand-accent)",
} as const;

// ---------------------------------------------------------------------------
// Chart Palette (data visualisation colors)
// Primary series is ember (the brand). Other series are neutral categorical
// hues that read well against both light and dark surfaces.
// ---------------------------------------------------------------------------

export const CHART = {
  ember: "var(--brand-accent)",
  indigo: "#818CF8",
  green: "var(--status-success)",
  amber: "var(--status-warning)",
  red: "var(--status-error)",
  muted: "var(--text-tertiary)",
} as const;

// ---------------------------------------------------------------------------
// Syntax Highlight Palette (code block token colors)
// ---------------------------------------------------------------------------

export const SYNTAX = {
  string: "var(--code-string)",
  func: "var(--code-fn)",
  keyword: "var(--brand-accent)",
  comment: "var(--code-comment)",
} as const;

// ---------------------------------------------------------------------------
// Language Brand Colors (code tab indicators)
// ---------------------------------------------------------------------------

export const LANG_COLORS = {
  typescript: "#3B82F6",
  python: "#F59E0B",
  go: "#06B6D4",
  rust: "#F97316",
  ruby: "#E53E3E",
  java: "#F89820",
  csharp: "#9B59B6",
  php: "#777BB4",
} as const;
