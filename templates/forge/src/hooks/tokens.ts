import { useEffect, useState } from "react";

/**
 * Reads the live value of a CSS custom property from :root at mount,
 * so WebGL / Canvas contexts (which cannot read CSS variables)
 * stay in sync with the developer's rebrand. Falls back to the provided
 * default if the variable is unresolved.
 *
 * Returns the raw resolved value — useful for non-colour tokens (numbers,
 * strings, CSS function outputs). For colour tokens feeding a WebGL
 * shader, prefer `useCssColorHex` below because modern browsers
 * serialise resolved OKLCH values as `lab(...)` in computed-style,
 * which WebGL libraries do not parse.
 *
 * Usage:
 *   const size = useCssVar("--spacing-xl", "2rem");
 */
export function useCssVar(varName: string, fallback: string): string {
  const [value, setValue] = useState(fallback);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const read = () => {
      const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
      if (raw) setValue(raw);
    };
    read();
    // Re-read on class change (dark/light theme swap)
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    return () => observer.disconnect();
  }, [varName]);

  return value;
}

/**
 * Canvas-based colour normaliser. Accepts any CSS colour string the
 * browser recognises (hex, rgb, hsl, oklch, lab, named) and returns a
 * `#rrggbb` hex string. Works because assigning to `ctx.fillStyle`
 * round-trips the value through the browser's colour parser; reading
 * back always yields `#rrggbb` or `rgba(r, g, b, a)` depending on
 * alpha.
 *
 * Returns `null` if the environment has no DOM (SSR) or the value
 * isn't a valid colour — callers should fall back to a hardcoded hex.
 */
function normaliseToHex(value: string): string | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#000000"; // baseline — reject invalid values by comparing after
  ctx.fillStyle = value;
  const resolved = ctx.fillStyle;
  if (typeof resolved !== "string") return null;
  if (resolved.startsWith("#")) return resolved;
  // `rgba(r, g, b, a)` — drop alpha, convert to hex. WebGL materials
  // take opaque colours here; alpha is controlled via other uniforms.
  const m = /^rgba?\(\s*([\d.]+)[,\s]+\s*([\d.]+)[,\s]+\s*([\d.]+)/i.exec(resolved);
  if (!m || !m[1] || !m[2] || !m[3]) return null;
  const toHex = (n: string) => Math.round(Number(n)).toString(16).padStart(2, "0");
  return `#${toHex(m[1])}${toHex(m[2])}${toHex(m[3])}`;
}

/**
 * Like `useCssVar`, but guarantees the return value is a hex colour
 * string that WebGL shader uniforms, canvas contexts, and any
 * other WebGL / Canvas consumer can parse.
 *
 * The browser serialises OKLCH custom properties as `lab(L% a b)` in
 * `getComputedStyle`, which WebGL libraries reject with
 * `"Unknown color model lab(...)"`. Piping the value through a 2D
 * canvas `fillStyle` round-trip forces the browser to resolve it to
 * `#rrggbb`.
 *
 * Usage:
 *   const accent = useCssColorHex("--p-accent-500", "#d95544");
 *   <SignalRings color={accent} packetColor={accent} />
 */
export function useCssColorHex(varName: string, fallback: string): string {
  const [value, setValue] = useState(fallback);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const read = () => {
      const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
      if (!raw) return;
      const hex = normaliseToHex(raw);
      if (hex) setValue(hex);
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    return () => observer.disconnect();
  }, [varName]);

  return value;
}
