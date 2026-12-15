"use client";

import { useCallback } from "react";
import { useCanvasLoop, type CanvasFrame } from "@/hooks/use-canvas-loop";

interface PulseLinesProps {
  /** Gradient stops, left to right. */
  colors: readonly string[];
  /** Number of traces (default 7). */
  lines?: number;
}

/** Height of a stylised heartbeat at `x`, measured from the centre of the beat. */
function heartbeat(x: number): number {
  const bump = (centre: number, spread: number, size: number) =>
    size * Math.exp(-(((x - centre) / spread) ** 2));
  return bump(-0.075, 0.018, 0.14) + bump(-0.014, 0.006, -0.2) + bump(0, 0.008, 1) + bump(0.016, 0.007, -0.32) + bump(0.085, 0.026, 0.24);
}

/**
 * Background of gently swaying monitor traces. A heartbeat travels along each
 * one in turn. Decorative only.
 */
export function PulseLines({ colors, lines = 7 }: PulseLinesProps) {
  const draw = useCallback(
    ({ ctx, width, height, time }: CanvasFrame) => {
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      colors.forEach((colour, index) => gradient.addColorStop(index / Math.max(1, colors.length - 1), colour));
      ctx.strokeStyle = gradient;
      ctx.lineJoin = "round";
      const step = Math.max(2, width / 480);

      for (let line = 0; line < lines; line++) {
        const depth = (line + 1) / lines;
        const baseline = height * (0.34 + 0.52 * (line / Math.max(1, lines - 1)));
        const beat = ((time * 0.11 + line * 0.37) % 1.4) - 0.2;
        ctx.globalAlpha = 0.18 + 0.4 * depth;
        ctx.lineWidth = 1 + depth * 0.6;
        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const across = x / width;
          const sway =
            Math.sin(across * 5 + time * 0.35 + line * 0.8) * height * 0.018 +
            Math.sin(across * 11 - time * 0.22 + line) * height * 0.006;
          const y = baseline + sway - heartbeat(across - beat) * height * 0.11 * depth;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
    [colors, lines],
  );
  const canvasRef = useCanvasLoop(draw);

  return <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />;
}
