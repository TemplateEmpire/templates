"use client";

import { useId } from "react";

// ─── Radar Background ────────────────────────────────────────────────────────
// Rotating radar sweep with concentric rings and pulsing blips.
// Designed as an ambient cybersecurity background element.
//
// Colour cascade: the wrapper's inline `color` feeds every stroke/fill via
// `currentColor` (SVG stopColor supports this too). Override via CSS variable
// or the `color` prop — default follows `--brand-accent` in globals.css.

interface RadarBgProps {
  /** Additional classes for the wrapper (positioning, opacity, etc.) */
  className?: string;
  /** Number of concentric rings (default 5) */
  rings?: number;
  /** Duration of one full sweep rotation in seconds (default 5) */
  sweepDuration?: number;
  /** Show pulsing blips on the rings (default true) */
  showBlips?: boolean;
  /** CSS colour fed to every stroke/fill via `currentColor`. Default: `var(--brand-accent)`. */
  color?: string;
}

/** Fixed blip positions (angle in degrees, ring index 1-based) */
const BLIP_POSITIONS = [
  { angle: 42, ring: 2 },
  { angle: 135, ring: 4 },
  { angle: 198, ring: 3 },
  { angle: 275, ring: 1 },
  { angle: 310, ring: 5 },
  { angle: 88, ring: 3 },
  { angle: 225, ring: 2 },
] as const;

export function RadarBg({
  className = "",
  rings = 5,
  sweepDuration = 5,
  showBlips = true,
  color = "var(--brand-accent)",
}: RadarBgProps) {
  const id = useId();

  const cx = 200;
  const cy = 200;
  const maxR = 180;
  const ringSpacing = maxR / rings;

  return (
    <div
      className={`pointer-events-none select-none ${className}`}
      style={{ color }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 400 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        <defs>
          {/* Sweep gradient — fades from brand colour to transparent */}
          <linearGradient
            id={`${id}-sweep-grad`}
            x1="0"
            y1="0"
            x2="1"
            y2="0"
          >
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.35" />
          </linearGradient>

          {/* Conic sweep as a rotated wedge */}
          <radialGradient id={`${id}-blip-grad`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.9" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ── Concentric rings ─────────────────────────────────────── */}
        {Array.from({ length: rings }, (_, i) => {
          const r = ringSpacing * (i + 1);
          return (
            <circle
              key={`ring-${String(i)}`}
              cx={cx}
              cy={cy}
              r={r}
              stroke="currentColor"
              strokeOpacity="0.07"
              strokeWidth="1"
              fill="none"
            />
          );
        })}

        {/* ── Cross-hairs ──────────────────────────────────────────── */}
        <line
          x1={cx - maxR}
          y1={cy}
          x2={cx + maxR}
          y2={cy}
          stroke="currentColor"
          strokeOpacity="0.05"
          strokeWidth="0.5"
        />
        <line
          x1={cx}
          y1={cy - maxR}
          x2={cx}
          y2={cy + maxR}
          stroke="currentColor"
          strokeOpacity="0.05"
          strokeWidth="0.5"
        />

        {/* ── Centre dot ───────────────────────────────────────────── */}
        <circle
          cx={cx}
          cy={cy}
          r="3"
          fill="currentColor"
          fillOpacity="0.15"
        />

        {/* ── Sweep arm (rotating line + trailing wedge) ───────────── */}
        <g className="radar-sweep-group" style={{ transformOrigin: `${String(cx)}px ${String(cy)}px` }}>
          {/* Trailing cone (30-degree wedge) */}
          <path
            d={`M ${String(cx)} ${String(cy)} L ${String(cx + maxR)} ${String(cy)} A ${String(maxR)} ${String(maxR)} 0 0 0 ${String(cx + maxR * Math.cos((-30 * Math.PI) / 180))} ${String(cy + maxR * Math.sin((-30 * Math.PI) / 180))} Z`}
            fill={`url(#${id}-sweep-grad)`}
            opacity="0.6"
          />

          {/* Leading line */}
          <line
            x1={cx}
            y1={cy}
            x2={cx + maxR}
            y2={cy}
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
        </g>

        {/* ── Blips ────────────────────────────────────────────────── */}
        {showBlips &&
          BLIP_POSITIONS.filter((b) => b.ring <= rings).map((blip, i) => {
            const r = ringSpacing * blip.ring;
            const rad = (blip.angle * Math.PI) / 180;
            const bx = cx + r * Math.cos(rad);
            const by = cy + r * Math.sin(rad);
            return (
              <circle
                key={`blip-${String(i)}`}
                cx={bx}
                cy={by}
                r="4"
                fill={`url(#${id}-blip-grad)`}
                className="radar-blip"
                style={{ animationDelay: `${String(i * 0.7)}s` }}
              />
            );
          })}
      </svg>

      {/* ── Scoped styles + keyframes ──────────────────────────────── */}
      <style>{`
        .radar-sweep-group {
          animation: radar-rotate ${String(sweepDuration)}s linear infinite;
        }

        .radar-blip {
          animation: radar-blip-pulse 2.5s ease-in-out infinite;
        }

        @keyframes radar-rotate {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        @keyframes radar-blip-pulse {
          0%, 100% { opacity: 0.15; r: 3; }
          50%      { opacity: 0.7; r: 6; }
        }

        @media (prefers-reduced-motion: reduce) {
          .radar-sweep-group {
            animation: none;
          }
          .radar-blip {
            animation: none;
            opacity: 0.4;
          }
        }
      `}</style>
    </div>
  );
}
