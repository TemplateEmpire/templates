"use client";

import { WEBGL } from "@/lib/tokens";
import { useAmbientGlowRenderer } from "@/components/ui/use-ambient-glow-renderer";

interface AmbientGlowProps {
  color?: [number, number, number];
  centre?: [number, number];
  radius?: number | [number, number];
  intensity?: number;
  bg?: [number, number, number];
  transparent?: boolean;
  className?: string;
}

export function AmbientGlow({
  color = WEBGL.ambientBrand,
  centre = [0.5, 0.5],
  radius = 0.6,
  intensity = 0.15,
  bg = WEBGL.darkBackground,
  transparent = false,
  className,
}: AmbientGlowProps) {
  const canvasRef = useAmbientGlowRenderer({
    color,
    centre,
    radius,
    intensity,
    bg,
  });

  // Degrade-to-dark fallback. For opaque glows (transparent=false) paint the
  // same bg colour behind the canvas. If WebGL fails or its context is lost
  // (e.g. the browser hits its per-page context cap), the alpha:true canvas
  // stays transparent and this layer shows the dark background, never the
  // white that an opaque canvas composites in Chromium on context loss.
  // Transparent glows need no fallback: a failed canvas reveals the real
  // background behind it.
  const fallbackBg = `rgb(${Math.round(bg[0] * 255)} ${Math.round(bg[1] * 255)} ${Math.round(bg[2] * 255)})`;

  return (
    <>
      {!transparent && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${className ?? ""}`}
          style={{ zIndex: 0, backgroundColor: fallbackBg }}
        />
      )}
      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute inset-0 h-full w-full ${className ?? ""}`}
        style={{ zIndex: 0 }}
        aria-hidden="true"
      />
    </>
  );
}
