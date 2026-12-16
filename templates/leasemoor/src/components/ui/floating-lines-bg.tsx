"use client";

import { cn } from "@/lib/utils";

interface FloatingLinesBgProps {
  className?: string;
}

const LINES = [
  { top: "10%", left: "-5%", length: 400, rotate: 15, opacity: 0.06, duration: "38s", delay: "0s" },
  { top: "25%", left: "20%", length: 320, rotate: -12, opacity: 0.05, duration: "42s", delay: "-8s" },
  { top: "40%", left: "50%", length: 280, rotate: 22, opacity: 0.07, duration: "35s", delay: "-14s" },
  { top: "55%", left: "-10%", length: 500, rotate: 10, opacity: 0.05, duration: "45s", delay: "-4s" },
  { top: "15%", left: "70%", length: 350, rotate: -25, opacity: 0.06, duration: "40s", delay: "-18s" },
  { top: "65%", left: "30%", length: 420, rotate: 28, opacity: 0.07, duration: "36s", delay: "-10s" },
  { top: "80%", left: "60%", length: 260, rotate: -18, opacity: 0.05, duration: "44s", delay: "-22s" },
  { top: "35%", left: "85%", length: 380, rotate: 14, opacity: 0.06, duration: "32s", delay: "-6s" },
] as const;

/**
 * Floating diagonal lines background.
 * Thin sky-blue lines drift across the viewport like architectural wireframe blueprints in motion.
 */
export function FloatingLinesBg({ className }: FloatingLinesBgProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <style>{`
        @keyframes float-diagonal {
          0% { transform: var(--line-rotate) translate(0, 0); }
          25% { transform: var(--line-rotate) translate(40px, -30px); }
          50% { transform: var(--line-rotate) translate(-20px, 20px); }
          75% { transform: var(--line-rotate) translate(30px, 35px); }
          100% { transform: var(--line-rotate) translate(0, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .float-line-animate { animation: none !important; }
        }
      `}</style>
      {LINES.map((line, i) => (
        <div
          key={i}
          className="float-line-animate absolute"
          style={{
            top: line.top,
            left: line.left,
            width: line.length,
            height: 1,
            opacity: line.opacity,
            background: `linear-gradient(90deg, transparent 0%, var(--p-accent-600) 20%, var(--p-accent-600) 80%, transparent 100%)`,
            ["--line-rotate" as string]: `rotate(${line.rotate}deg)`,
            transform: `rotate(${line.rotate}deg)`,
            animation: `float-diagonal ${line.duration} ease-in-out ${line.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}
