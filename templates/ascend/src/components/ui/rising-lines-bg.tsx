"use client";

import { cn } from "@/lib/utils";

interface RisingLinesBgProps {
  className?: string;
}

const LINES = [
  { left: "8%", height: 180, opacity: 0.06, duration: "24s", delay: "0s", width: 1 },
  { left: "16%", height: 260, opacity: 0.07, duration: "28s", delay: "-4s", width: 2 },
  { left: "25%", height: 200, opacity: 0.05, duration: "32s", delay: "-10s", width: 1 },
  { left: "35%", height: 300, opacity: 0.08, duration: "26s", delay: "-2s", width: 1 },
  { left: "44%", height: 220, opacity: 0.06, duration: "30s", delay: "-7s", width: 2 },
  { left: "55%", height: 280, opacity: 0.07, duration: "22s", delay: "-12s", width: 1 },
  { left: "64%", height: 190, opacity: 0.05, duration: "35s", delay: "-5s", width: 1 },
  { left: "73%", height: 250, opacity: 0.08, duration: "27s", delay: "-15s", width: 2 },
  { left: "82%", height: 210, opacity: 0.06, duration: "31s", delay: "-9s", width: 1 },
  { left: "91%", height: 270, opacity: 0.07, duration: "25s", delay: "-3s", width: 1 },
] as const;

/**
 * Rising vertical lines background.
 * Thin indigo lines rise from bottom to top in a continuous motion,
 * evoking growth, progress, and ascending knowledge.
 */
export function RisingLinesBg({ className }: RisingLinesBgProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <style>{`
        @keyframes rising-line {
          0% {
            transform: translateY(100vh);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-120%);
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .rising-line-animate { animation: none !important; opacity: 0.5 !important; }
        }
      `}</style>
      {LINES.map((line, i) => (
        <div
          key={i}
          className="rising-line-animate absolute bottom-0"
          style={{
            left: line.left,
            width: line.width,
            height: line.height,
            opacity: line.opacity,
            background: `linear-gradient(to top, transparent 0%, oklch(0.46 0.16 270) 30%, oklch(0.46 0.16 270) 70%, transparent 100%)`,
            animation: `rising-line ${line.duration} linear ${line.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}
