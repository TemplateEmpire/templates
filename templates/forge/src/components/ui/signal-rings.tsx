"use client";

import { useCallback } from "react";
import { useCanvasLoop, type CanvasFrame } from "@/hooks/use-canvas-loop";

interface SignalRingsProps {
  /** Colour of the rings. Any CSS colour a canvas accepts. */
  color: string;
  /** Colour of the packets travelling round them. */
  packetColor: string;
  /** Number of rings (default 5). */
  rings?: number;
}

const TAU = Math.PI * 2;
const TRAIL_STEPS = 28;

/**
 * Hero background: request packets circling a set of network rings. Each ring
 * turns at its own speed, alternating direction, with a fading trail behind
 * every packet. Decorative only.
 */
export default function SignalRings({ color, packetColor, rings = 5 }: SignalRingsProps) {
  const draw = useCallback(
    ({ ctx, width, height, time }: CanvasFrame) => {
      const cx = width / 2;
      const cy = height / 2;
      const unit = Math.min(width, height);
      ctx.lineCap = "round";

      for (let ring = 0; ring < rings; ring++) {
        const radius = unit * (0.26 + ring * 0.095);
        const strength = 1 - ring / (rings + 1);
        const direction = ring % 2 === 0 ? 1 : -1;
        const spin = direction * time * (0.22 - ring * 0.025) + ring * 1.7;

        ctx.globalAlpha = 0.16 * strength;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, TAU);
        ctx.stroke();

        const packets = 1 + (ring % 3);
        for (let packet = 0; packet < packets; packet++) {
          const head = spin + (packet / packets) * TAU;
          ctx.strokeStyle = packetColor;
          ctx.lineWidth = 2;
          for (let step = 0; step < TRAIL_STEPS; step++) {
            const from = head - direction * step * 0.028;
            const to = from - direction * 0.028;
            ctx.globalAlpha = 0.6 * strength * (1 - step / TRAIL_STEPS) ** 2;
            ctx.beginPath();
            ctx.arc(cx, cy, radius, Math.min(from, to), Math.max(from, to));
            ctx.stroke();
          }
          ctx.globalAlpha = 0.85 * strength;
          ctx.fillStyle = packetColor;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(head) * radius, cy + Math.sin(head) * radius, 2.5, 0, TAU);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },
    [color, packetColor, rings],
  );
  const canvasRef = useCanvasLoop(draw);

  return <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />;
}
