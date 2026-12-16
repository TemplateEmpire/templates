/**
 * Blog category thumbnail colours — intentionally varied hues per category so
 * different content types are visually distinct. These are NOT brand colours.
 * Developers should replace with their own palette.
 */
export const CATEGORY_GRADIENTS: Record<string, { gradient: string; accent: string }> = {
  "Finance Ops":  { gradient: "linear-gradient(135deg, oklch(0.25 0.08 250) 0%, oklch(0.18 0.12 255) 100%)", accent: "oklch(0.65 0.2 255)" },
  "Payments":     { gradient: "linear-gradient(135deg, oklch(0.22 0.09 170) 0%, oklch(0.16 0.13 175) 100%)", accent: "oklch(0.65 0.2 170)" },
  "Analytics":    { gradient: "linear-gradient(135deg, oklch(0.24 0.1 290) 0%, oklch(0.17 0.14 295) 100%)",  accent: "oklch(0.65 0.2 290)" },
  "Compliance":   { gradient: "linear-gradient(135deg, oklch(0.23 0.08 30) 0%, oklch(0.17 0.12 35) 100%)",   accent: "oklch(0.65 0.2 30)"  },
};

/** Fallback thumbnail for uncategorised posts — uses CSS vars, no literals. */
export const DEFAULT_GRADIENT = {
  gradient: "linear-gradient(135deg, var(--surface-3), var(--surface-1))",
  accent: "var(--p-accent-400)",
};
