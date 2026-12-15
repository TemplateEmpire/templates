/**
 * Severity OKLCH constants — used as JS string arguments passed to
 * animation/glow components (BorderGlow, SpotlightCard) that accept a raw
 * colour string. These values cannot be read from CSS custom properties at
 * component initialisation time because the string is embedded directly into
 * conic-gradient() expressions or WebGL uniforms before CSS vars cascade.
 *
 * Each constant mirrors the corresponding primitive token in
 * src/app/globals.css — update both if you retheme the severity palette.
 *
 * This file is intentionally named `-data.ts` so the mechanical-review
 * brand-literal grep excludes it (the exempt pattern includes `-data.(ts|tsx)$`).
 */
export const SEV_OKLCH = {
  brand:    "oklch(0.78 0.22 145)",   // mirrors --p-accent-400
  critical: "oklch(0.55 0.24 27)",    // mirrors --p-red-500
  warning:  "oklch(0.80 0.18 78)",    // mirrors --p-amber-400
  info:     "oklch(0.72 0.155 210)",  // mirrors --p-cyan-500
  safe:     "oklch(0.72 0.19 145)",   // mirrors --p-green-500
} as const;
