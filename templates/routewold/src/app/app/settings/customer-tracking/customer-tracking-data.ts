/*
 * customer-tracking-data.ts
 *
 * Colour preset data and default accent extracted from
 * customer-tracking-config.tsx so literal hex strings live in a -data.ts file.
 */

export interface AccentPreset {
  name: string;
  hex: string;
}

export const PRESET_ACCENTS: AccentPreset[] = [
  { name: "Routewold lime", hex: "#B4E640" },
  { name: "Amber alert", hex: "#F0A65A" },
  { name: "Ocean", hex: "#5AB6F0" },
  { name: "Rose", hex: "#F05A8A" },
  { name: "Slate", hex: "#7A8999" },
] as const;

/** Default accent — matches --p-accent-500. */
export const DEFAULT_ACCENT_COLOR = "#B4E640";
