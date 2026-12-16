"use client";

import { useCanvasLoop, type CanvasFrame } from "@/hooks/use-canvas-loop";
import { cn } from "@/lib/utils";

const TILE = 120;
const QUARTER = Math.PI / 2;
const CYCLE = 14;

/** A repeatable value between 0 and 1 for a tile position. */
function scatter(column: number, row: number): number {
  const value = Math.sin(column * 91.7 + row * 47.3) * 9631.7;
  return value - Math.floor(value);
}

/** Draws a grid of arc tiles. Each tile makes a quarter turn now and then. */
function drawTiles({ ctx, width, height, time }: CanvasFrame) {
  ctx.strokeStyle = getComputedStyle(ctx.canvas).color;
  ctx.lineWidth = 1.25;

  for (let row = 0; row * TILE < height; row++) {
    for (let column = 0; column * TILE < width; column++) {
      const seed = scatter(column, row);
      const progress = time / CYCLE + seed * 4;
      const turn = Math.min((progress % 1) * CYCLE, 1.6) / 1.6;
      const eased = turn * turn * (3 - 2 * turn);
      ctx.save();
      ctx.translate((column + 0.5) * TILE, (row + 0.5) * TILE);
      ctx.rotate((Math.floor(progress) + eased) * QUARTER);
      ctx.globalAlpha = 0.35 + seed * 0.65;
      for (const radius of [TILE / 3, TILE / 2, (TILE * 2) / 3]) {
        ctx.beginPath();
        ctx.arc(-TILE / 2, -TILE / 2, radius, 0, QUARTER);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

/**
 * Background pattern of arc tiles that slowly rearrange themselves. It draws in
 * the element's text colour. Decorative only.
 */
export function TurningTiles({ className }: { className?: string }) {
  const canvasRef = useCanvasLoop(drawTiles);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none block h-full w-full", className)} />;
}
