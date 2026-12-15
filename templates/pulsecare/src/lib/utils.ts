import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Splits a brand name into a leading segment and an accent segment for the
 * two-tone wordmark (e.g. "PulseCare" → { lead: "Pulse", accent: "Care" }).
 * Keeps the rebrand one-file: editing SITE_CONFIG.name re-renders the
 * wordmark everywhere. Splits on the last internal capital (camelCase
 * convention); a single-word name renders entirely in the accent colour.
 */
export function brandWordmark(name: string): { lead: string; accent: string } {
  const match = name.match(/^(.*[a-z0-9])([A-Z].*)$/);
  if (match) return { lead: match[1] ?? "", accent: match[2] ?? "" };
  return { lead: "", accent: name };
}
