"use client";

import { cn } from "@/lib/utils";

/**
 * Soft Aurora Background
 *
 * Three overlapping gradient layers that slowly shift position and opacity,
 * creating a calming aurora borealis effect using the Pulse sage palette.
 *
 * Uses pure CSS keyframes -- no JS animation runtime required.
 * Respects `prefers-reduced-motion` by falling back to a static gradient.
 */

const LAYER_STYLES = {
  shared:
    "absolute inset-0 h-full w-full rounded-[50%] blur-[60px] will-change-transform",
} as const;

/**
 * Static CSS for aurora keyframe animations.
 * This is a compile-time constant containing only trusted CSS --
 * no user input is interpolated.
 */
const AURORA_CSS = `
@keyframes aurora-drift-1 {
  0%   { transform: translate(0, 0)      rotate(0deg);   opacity: 1; }
  33%  { transform: translate(4%, -3%)    rotate(2deg);   opacity: 0.7; }
  66%  { transform: translate(-3%, 4%)    rotate(-1deg);  opacity: 0.9; }
  100% { transform: translate(0, 0)      rotate(0deg);   opacity: 1; }
}
@keyframes aurora-drift-2 {
  0%   { transform: translate(0, 0)      rotate(0deg);   opacity: 0.8; }
  25%  { transform: translate(-5%, 2%)   rotate(-2deg);  opacity: 1; }
  50%  { transform: translate(3%, -4%)   rotate(1deg);   opacity: 0.65; }
  75%  { transform: translate(-2%, -1%)  rotate(-1deg);  opacity: 0.9; }
  100% { transform: translate(0, 0)      rotate(0deg);   opacity: 0.8; }
}
@keyframes aurora-drift-3 {
  0%   { transform: translate(0, 0)      rotate(0deg);   opacity: 0.7; }
  40%  { transform: translate(3%, 3%)    rotate(1.5deg); opacity: 1; }
  70%  { transform: translate(-4%, -2%)  rotate(-1deg);  opacity: 0.6; }
  100% { transform: translate(0, 0)      rotate(0deg);   opacity: 0.7; }
}
.aurora-layer-1 {
  animation: aurora-drift-1 30s ease-in-out infinite;
}
.aurora-layer-2 {
  animation: aurora-drift-2 38s ease-in-out infinite;
}
.aurora-layer-3 {
  animation: aurora-drift-3 25s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .aurora-layer-1,
  .aurora-layer-2,
  .aurora-layer-3 {
    animation: none;
  }
}`;

export function SoftAuroraBg({ className }: { className?: string }) {
  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden="true"
    >
      {/* Layer 1 -- primary sage, top-left drift */}
      <div
        className={cn(LAYER_STYLES.shared, "aurora-layer-1")}
        style={{
          backgroundImage:
            "linear-gradient(135deg, oklch(0.52 0.11 197 / 0.07), oklch(0.78 0.12 197 / 0.05), transparent 70%)",
          top: "-20%",
          left: "-10%",
          width: "120%",
          height: "120%",
        }}
      />

      {/* Layer 2 -- lighter sage, bottom-right drift */}
      <div
        className={cn(LAYER_STYLES.shared, "aurora-layer-2")}
        style={{
          backgroundImage:
            "conic-gradient(from 200deg, oklch(0.78 0.12 197 / 0.06), oklch(0.52 0.11 197 / 0.04), transparent 60%)",
          top: "10%",
          left: "20%",
          width: "110%",
          height: "110%",
        }}
      />

      {/* Layer 3 -- cool depth tone, center drift */}
      <div
        className={cn(LAYER_STYLES.shared, "aurora-layer-3")}
        style={{
          backgroundImage:
            "linear-gradient(315deg, oklch(0.60 0.06 200 / 0.03), oklch(0.78 0.12 197 / 0.04), transparent 65%)",
          top: "-5%",
          left: "-5%",
          width: "115%",
          height: "115%",
        }}
      />

      {/* Scoped CSS keyframe animations -- static trusted string, no user input */}
      <style>{AURORA_CSS}</style>
    </div>
  );
}
