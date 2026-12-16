"use client";

import { useCanvasLoop, type CanvasFrame } from "@/hooks/use-canvas-loop";
import { cn } from "@/lib/utils";

const TAU = Math.PI * 2;
const PATHS = 6;
const TILT = -0.22;

/** Draws tilted elliptical paths with small bodies travelling along them. */
function drawPaths({ ctx, width, height, time }: CanvasFrame) {
  const colour = getComputedStyle(ctx.canvas).color;
  const reach = Math.max(width, height * 1.4);
  ctx.save();
  ctx.translate(width / 2, height * 0.42);
  ctx.rotate(TILT);
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = 1;

  for (let path = 0; path < PATHS; path++) {
    const rx = reach * (0.2 + path * 0.085);
    const ry = rx * 0.34;
    const fade = 1 - path / (PATHS + 2);
    ctx.globalAlpha = 0.2 * fade;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.stroke();

    const bodies = 1 + (path % 2);
    for (let body = 0; body < bodies; body++) {
      const angle = time * (0.16 / (1 + path * 0.45)) + path * 1.9 + (body / bodies) * TAU;
      const depth = (Math.sin(angle) + 1) / 2;
      ctx.globalAlpha = (0.25 + depth * 0.6) * fade;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * rx, Math.sin(angle) * ry, 1.4 + depth * 2, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/**
 * Hero background of bodies circling on tilted orbits. It draws in the
 * element's text colour. Decorative only.
 */
export function OrbitPaths({ className }: { className?: string }) {
  const canvasRef = useCanvasLoop(drawPaths);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none block h-full w-full", className)} />;
}
