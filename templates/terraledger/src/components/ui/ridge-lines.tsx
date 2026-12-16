"use client";

import { useCanvasLoop, type CanvasFrame } from "@/hooks/use-canvas-loop";
import { cn } from "@/lib/utils";

const RIDGES = 9;

/** Draws layered hill outlines that drift slowly, nearest at the bottom. */
function drawRidges({ ctx, width, height, time }: CanvasFrame) {
  const colour = getComputedStyle(ctx.canvas).color;
  const step = Math.max(4, width / 240);
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;

  for (let ridge = 0; ridge < RIDGES; ridge++) {
    const near = (ridge + 1) / RIDGES;
    const base = height * (0.38 + 0.6 * near * near);
    const drift = time * (0.015 + near * 0.03) + ridge * 2.3;
    ctx.beginPath();
    for (let x = 0; x <= width + step; x += step) {
      const across = x / Math.max(width, 900);
      const hill =
        Math.sin(across * 4.2 + drift) * 0.055 +
        Math.sin(across * 9.1 - drift * 1.4 + ridge) * 0.022 +
        Math.sin(across * 19 + drift * 0.6) * 0.006;
      const y = base - hill * height * (0.6 + near);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.08 + near * 0.16;
    ctx.lineWidth = 1 + near * 0.5;
    ctx.stroke();
    ctx.lineTo(width + step, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.globalAlpha = 0.018;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/**
 * Background of slowly shifting ridge lines. It draws in the element's text
 * colour, so set that with a class such as `text-primary`. Decorative only.
 */
export function RidgeLines({ className }: { className?: string }) {
  const canvasRef = useCanvasLoop(drawRidges);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none block h-full w-full", className)} />;
}
