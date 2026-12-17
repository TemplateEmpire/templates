"use client";

import { useEffect, useRef } from "react";
import { useMotionSafe } from "@/lib/motion";

/* ─────────────────────────────────────────────────────────────────────────────
 * SilkWavesBg — layered sine-wave SVG animation for luxury backgrounds.
 *
 * Four translucent champagne waves animate with staggered horizontal drift,
 * creating a flowing-silk effect. Uses CSS translateX animation so the GPU
 * handles compositing — zero JS per frame when motion is allowed.
 *
 * prefers-reduced-motion: renders static waves, no animation.
 * ────────────────────────────────────────────────────────────────────────── */

interface WaveConfig {
  /** Vertical baseline offset (fraction of viewBox height, 0-1). */
  baseY: number;
  /** Number of full sine periods across the doubled path width. */
  frequency: number;
  /** Peak amplitude in SVG units. */
  amplitude: number;
  /** CSS animation duration in seconds. */
  duration: number;
  /** Fill opacity (0-1). */
  opacity: number;
}

const WAVE_LAYERS: WaveConfig[] = [
  { baseY: 0.55, frequency: 1.2, amplitude: 18, duration: 28, opacity: 0.08 },
  { baseY: 0.62, frequency: 1.6, amplitude: 14, duration: 22, opacity: 0.06 },
  { baseY: 0.70, frequency: 2.0, amplitude: 10, duration: 32, opacity: 0.05 },
  { baseY: 0.78, frequency: 2.6, amplitude: 7, duration: 26, opacity: 0.07 },
];

/** Champagne tone in Noir's understated palette. */
const WAVE_COLOR = "oklch(0.50 0.03 92)";

const VIEW_W = 1200;
const VIEW_H = 200;

/**
 * Build a sine-wave SVG path that spans 2x the viewBox width so the
 * looping translateX(-50%) creates a seamless infinite scroll.
 */
function buildWavePath(cfg: WaveConfig): string {
  const doubleW = VIEW_W * 2;
  const y0 = cfg.baseY * VIEW_H;
  const steps = 120;
  const dx = doubleW / steps;

  let d = `M0,${VIEW_H}`;
  d += ` L0,${y0}`;

  for (let i = 0; i <= steps; i++) {
    const x = i * dx;
    const angle = (i / steps) * cfg.frequency * Math.PI * 2;
    const y = y0 + Math.sin(angle) * cfg.amplitude;
    d += ` L${x.toFixed(1)},${y.toFixed(1)}`;
  }

  d += ` L${doubleW},${VIEW_H} Z`;
  return d;
}

interface SilkWavesBgProps {
  className?: string;
}

export function SilkWavesBg({ className }: SilkWavesBgProps) {
  const motionSafe = useMotionSafe();
  const svgRef = useRef<SVGSVGElement>(null);

  /* Inject the keyframes rule once — avoids a global CSS file for a single
     component while keeping the animation declarative via CSS. */
  useEffect(() => {
    const id = "silk-waves-kf";
    if (document.getElementById(id)) return;

    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      @keyframes silk-drift {
        from { transform: translateX(0); }
        to   { transform: translateX(-50%); }
      }
    `;
    document.head.appendChild(style);

    return () => {
      style.remove();
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        overflow: "hidden",
      }}
    >
      {WAVE_LAYERS.map((cfg, i) => (
        <g
          key={i}
          style={
            motionSafe
              ? {
                  animation: `silk-drift ${cfg.duration}s linear infinite`,
                  willChange: "transform",
                }
              : undefined
          }
        >
          <path
            d={buildWavePath(cfg)}
            fill={WAVE_COLOR}
            fillOpacity={cfg.opacity}
          />
        </g>
      ))}
    </svg>
  );
}
