"use client";

import { useEffect, useId, useRef } from "react";

/*
 * Sparkline — pure-SVG micro-chart.
 *
 * No charting lib dep. Path is animated on mount via stroke-dashoffset,
 * which respects `prefers-reduced-motion` (reduced users see the static
 * fully-drawn path). Gradient fill + stroke both key off a single CSS
 * custom-property name so rebranding is one token edit.
 *
 * Accepts an optional `trend` prop to auto-colour by direction:
 *   "up-good"   — rising series is accent; falling is failed-red
 *   "up-bad"    — rising series is failed-red; falling is blue
 *   undefined   — respects `color` prop literally
 */

interface SparklineProps {
  data: number[];
  /** CSS var name WITHOUT --, e.g. "accent". Defaults to accent. */
  color?: string;
  width?: number;
  height?: number;
  className?: string;
  trend?: "up-good" | "up-bad";
  ariaLabel?: string;
}

export function Sparkline({
  data,
  color = "accent",
  width = 80,
  height = 28,
  className,
  trend,
  ariaLabel,
}: SparklineProps) {
  const id = useId();
  const pathRef = useRef<SVGPathElement | null>(null);

  // Derive colour from trend direction (if passed).
  const resolvedColor =
    trend && data.length >= 2
      ? (data[data.length - 1] > data[0]
          ? (trend === "up-good"
              ? "accent"
              : "status-failed-text")
          : (trend === "up-good"
              ? "status-failed-text"
              : "accent"))
      : color;

  const cssColor = `var(--${resolvedColor})`;

  // Compute paths — guarded for < 2 points so they render as empty strings
  // and the rest of the component renders an empty SVG below. Hook order
  // must stay stable regardless of data length.
  const hasEnoughPoints = data.length >= 2;
  const min = hasEnoughPoints ? Math.min(...data) : 0;
  const max = hasEnoughPoints ? Math.max(...data) : 1;
  const range = max - min || 1;
  const stepX = hasEnoughPoints ? width / (data.length - 1) : 0;
  const toY = (v: number) => height - ((v - min) / range) * (height - 4) - 2;

  const points = hasEnoughPoints
    ? data.map((v, i) => [i * stepX, toY(v)] as const)
    : [];
  const linePath = points.reduce(
    (acc, [x, y], i) =>
      acc + (i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : ` L ${x.toFixed(2)} ${y.toFixed(2)}`),
    "",
  );
  const areaPath = hasEnoughPoints
    ? `${linePath} L ${width} ${height} L 0 ${height} Z`
    : "";

  // Trigger the stroke-draw animation after mount. Always called — keyed
  // off `linePath` so the animation replays when data changes.
  useEffect(() => {
    const el = pathRef.current;
    if (!el || !linePath) return;
    const length = el.getTotalLength();
    if (!length) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      el.style.strokeDasharray = "none";
      el.style.strokeDashoffset = "0";
      return;
    }
    el.style.strokeDasharray = `${length}`;
    el.style.strokeDashoffset = `${length}`;
    el.getBoundingClientRect();
    el.style.transition = "stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1)";
    el.style.strokeDashoffset = "0";
  }, [linePath]);

  if (!hasEnoughPoints) {
    return (
      <svg
        width={width}
        height={height}
        className={className}
        aria-hidden={ariaLabel ? undefined : true}
        aria-label={ariaLabel}
        role={ariaLabel ? "img" : undefined}
      />
    );
  }

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      aria-hidden={ariaLabel ? undefined : true}
      aria-label={ariaLabel}
      role={ariaLabel ? "img" : undefined}
    >
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={cssColor} stopOpacity="0.25" />
          <stop offset="100%" stopColor={cssColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#spark-${id})`} />
      <path
        ref={pathRef}
        d={linePath}
        fill="none"
        stroke={cssColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Last-point dot */}
      <circle
        cx={points[points.length - 1][0]}
        cy={points[points.length - 1][1]}
        r="2"
        fill={cssColor}
      />
    </svg>
  );
}
