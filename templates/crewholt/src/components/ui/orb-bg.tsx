"use client";

import { cn } from "@/lib/utils";

interface OrbBgProps {
  className?: string;
}

const ORBS = [
  {
    size: 360,
    color: "oklch(0.48 0.12 332)",
    opacity: 0.08,
    top: "8%",
    left: "12%",
    animationDuration: "34s",
    animationDelay: "0s",
  },
  {
    size: 280,
    color: "oklch(0.48 0.12 332)",
    opacity: 0.07,
    top: "55%",
    left: "65%",
    animationDuration: "38s",
    animationDelay: "-8s",
  },
  {
    size: 320,
    color: "oklch(0.72 0.14 332)",
    opacity: 0.04,
    top: "30%",
    left: "40%",
    animationDuration: "32s",
    animationDelay: "-14s",
  },
  {
    size: 240,
    color: "oklch(0.48 0.12 332)",
    opacity: 0.06,
    top: "70%",
    left: "20%",
    animationDuration: "36s",
    animationDelay: "-5s",
  },
] as const;

/**
 * Floating gradient orbs background.
 * Warm rose tones with slow drift animation for a friendly, approachable feel.
 */
export function OrbBg({ className }: OrbBgProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <style>{`
        @keyframes orb-drift {
          0% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(30px, -20px) scale(1.05); }
          50% { transform: translate(-15px, 25px) scale(0.97); }
          75% { transform: translate(20px, 15px) scale(1.03); }
          100% { transform: translate(0, 0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .orb-animate { animation: none !important; }
        }
      `}</style>
      {ORBS.map((orb, i) => (
        <div
          key={i}
          className="orb-animate absolute rounded-full"
          style={{
            width: orb.size,
            height: orb.size,
            background: orb.color,
            opacity: orb.opacity,
            top: orb.top,
            left: orb.left,
            filter: "blur(80px)",
            animation: `orb-drift ${orb.animationDuration} ease-in-out ${orb.animationDelay} infinite`,
          }}
        />
      ))}
    </div>
  );
}
