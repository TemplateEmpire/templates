"use client";

/*
 * useBrandColors — runtime bridge between the CSS token system and WebGL.
 *
 * WebGL shaders (the hero orb) take hex colour props and cannot read
 * CSS custom properties. To honour the kit's central-customisation promise
 * ("change the OKLCH primitives in globals.css and everything cascades"),
 * this hook resolves the live computed value of the brand tokens to sRGB hex
 * at mount — and re-resolves on theme change — so anyone who re-hues
 * globals.css sees the orb follow automatically, with zero manual sync.
 *
 * Resolution path: getComputedStyle returns the token as lab()/oklch()/rgb()
 * depending on the browser; a 1×1 canvas fill converts any CSS colour to
 * sRGB bytes reliably. SSR-safe: returns the tokens.ts BRAND fallbacks until
 * the client effect runs (the orb is itself ssr:false, so the first
 * painted frame already uses the resolved value).
 */

import { useEffect, useState } from "react";
import { BRAND } from "@/lib/tokens";

const GLOW_FALLBACK = "#ff9e9b"; // mirrors --p-accent-300

function resolveCssColorToHex(cssVar: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const probe = document.createElement("span");
  probe.style.color = `var(${cssVar})`;
  probe.style.display = "none";
  document.body.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d");
  if (!ctx) return fallback;
  ctx.fillStyle = "#000";
  ctx.fillStyle = computed; // canvas normalises lab()/oklch()/rgb() → sRGB
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

export interface BrandColors {
  /** Resolved --primary (brand coral; shifts 400→600 between dark/light). */
  core: string;
  /** Resolved --p-accent-300 (lighter coral, used for the orb's outer glow). */
  glow: string;
}

export function useBrandColors(): BrandColors {
  const [colors, setColors] = useState<BrandColors>({
    core: BRAND.primary.accent,
    glow: GLOW_FALLBACK,
  });

  useEffect(() => {
    const read = () => {
      const next = {
        core: resolveCssColorToHex("--primary", BRAND.primary.accent),
        glow: resolveCssColorToHex("--p-accent-300", GLOW_FALLBACK),
      };
      setColors((prev) => (prev.core === next.core && prev.glow === next.glow ? prev : next));
    };
    read();
    // The theme toggle swaps the `dark`/`light` class on <html>; re-resolve so
    // the orb tracks the active theme's --primary stop.
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return colors;
}
