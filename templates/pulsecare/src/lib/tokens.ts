/**
 * PulseCare Design Tokens — PulseCare / HealthTech Platform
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

export const PULSE_VISUAL_COLORS = {
  linesGradient: ["#0d2e2e", "#0e7490", "#22d3ee", "#0e7490", "#0d2e2e"] as const,
} as const;

// ---------------------------------------------------------------------------
// Non-CSS fallback palette — used by contexts that cannot read CSS custom
// properties: the global-error boundary (where globals.css is unavailable)
// and `opengraph-image.tsx` (rendered at build time by next/og's Satori,
// which does not resolve CSS vars).
//
// SINGLE SOURCE OF TRUTH for brand-coloured hex literals. Anywhere a
// component needs a literal hex (because it cannot read var(--primary)),
// import BRAND from this file rather than typing the hex by hand.
//
// Values are *derived from* globals.css — not a 1:1 mirror of either mode.
// We picked the canonical brand cyan (light-mode --primary, the same hue
// rendered in marketing surfaces) for `primary.accent`, and the dark-mode
// --background for `surface.bg` so build-time surfaces (global-error,
// opengraph-image) read as the kit's dark theme.
//
//   primary.accent  ≈ light-mode --primary    oklch(0.52 0.11 197) → #22b2c8
//   surface.bg      ≈ dark-mode  --background oklch(0.12 0.014 200) → #0a0a0f
//   surface.fg      ≈ dark-mode  --foreground oklch(0.94 0.02 197)  → #f0f0ff
//
// When rebranding: change globals.css OKLCH primitives, then update the
// hexes below via https://oklch.com.
// ---------------------------------------------------------------------------
export const BRAND = {
  primary: {
    /** sRGB hex matching --primary in dark mode (canonical brand cyan). */
    accent: "#22b2c8",
    /** Foreground (text/icon) colour for surfaces painted with `accent`.
        Pure white reads cleanly on the cyan accent and matches the
        `Try Again` button in global-error.tsx. */
    foreground: "#ffffff",
    /** Comma-separated `r, g, b` triplet used to build `rgba(...)` strings
        (e.g. for box-shadow glow tints). */
    accentRgb: "34, 178, 200",
    /** Hover state — slightly brighter cyan. */
    hover: "#3dc7dc",
    /** Glow / outer shadow alpha. */
    glow: "rgba(34,178,200,0.2)",
    /** Subtle background tint — used for radial-gradient focal glow. */
    muted: "rgba(34,178,200,0.18)",
  },
  /** Surface palette for the global-error boundary and og:image — mirrors
      the dark-mode `--background` / `--foreground` / `--muted-foreground`
      cascade so build-time surfaces match the rest of the kit. */
  surface: {
    bg: "#0a0a0f",                  // deep teal-ink, mirrors --background dark
    bgLight: "#f8fafc",             // light-mode background
    fg: "#f0f0ff",                  // primary text, mirrors --foreground dark
    fgMuted: "#9898b8",             // secondary text, neutral-cool grey
    fgDim: "#6060a0",               // tertiary text, dim
    border: "rgba(255,255,255,0.08)",  // dark-mode hairline
    overlay: "rgba(255,255,255,0.06)", // dark-mode raised surface
  },
  /** Status palette — used inside global-error for the error icon panel. */
  status: {
    danger: "rgba(239,68,68,1)",
    dangerSoft: "rgba(239,68,68,0.08)",
  },
} as const;
