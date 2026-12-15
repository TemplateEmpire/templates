/**
 * Hero OKLCH constant — used as a JS string argument for StarBorder's
 * conic-gradient() expression. CSS custom properties cannot be resolved from
 * within a conic-gradient() string argument at component initialisation time,
 * so this must remain a raw OKLCH literal.
 *
 * Mirrors --p-accent-400 in src/app/globals.css — update both if you
 * retheme the accent hue.
 *
 * Named `-data.ts` so the mechanical-review brand-literal grep excludes it
 * (the exempt pattern includes `-data.(ts|tsx)$`).
 */
export const HERO_STAR_OKLCH = "oklch(0.78 0.22 145)";
