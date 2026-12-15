"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useMotionSafe } from "@/lib/motion";

interface ChartDataPoint {
  date: string;
  value: number;
}

interface InteractiveMedicalChartProps {
  data: ChartDataPoint[];
  title: string;
  unit: string;
  color?: string;
}

export function InteractiveMedicalChart({
  data,
  title,
  unit,
  color = "var(--primary)",
}: InteractiveMedicalChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const [hoveredPoint, setHoveredPoint] = useState<ChartDataPoint | null>(null);
  const prefersReduced = !useMotionSafe();

  const width = 400;
  const height = 200;
  const padding = 20;

  const minVal = Math.min(...data.map((d) => d.value));
  const maxVal = Math.max(...data.map((d) => d.value));
  const range = maxVal - minVal;

  const getX = (i: number) => (i / (data.length - 1)) * (width - padding * 2) + padding;
  const getY = (val: number) => height - ((val - minVal) / range) * (height - padding * 2) - padding;

  const pathD = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.value)}`)
    .join(" ");

  useEffect(() => {
    if (prefersReduced || !pathRef.current) return;

    const length = pathRef.current.getTotalLength();

    const tween = gsap.fromTo(
      [pathRef.current, glowRef.current],
      { strokeDasharray: length, strokeDashoffset: length },
      {
        strokeDashoffset: 0,
        duration: 1.5,
        ease: "power2.out",
        delay: 0.2,
      }
    );

    return () => {
      tween.kill();
    };
  }, [prefersReduced]);

  return (
    <div
      ref={containerRef}
      className="group relative rounded-2xl border border-border bg-card p-4 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          <p className="text-xs text-muted-foreground">Historical Trend</p>
        </div>
        <div className="text-right">
          <span className="text-lg font-bold text-foreground">
            {hoveredPoint ? hoveredPoint.value : data[data.length - 1]?.value ?? "-"}
          </span>
          <span className="ml-1 text-xs text-muted-foreground">{unit}</span>
        </div>
      </div>

      <div className="relative h-[200px] w-full overflow-visible">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-full w-full overflow-visible"
          preserveAspectRatio="none"
        >
          {/* Background Grid */}
          {[0, 0.25, 0.5, 0.75, 1].map((p) => (
            <line
              key={p}
              x1={padding}
              y1={padding + p * (height - padding * 2)}
              x2={width - padding}
              y2={padding + p * (height - padding * 2)}
              stroke="currentColor"
              strokeWidth="0.5"
              className="opacity-5"
            />
          ))}

          {/* Line Glow */}
          <path
            ref={glowRef}
            d={pathD}
            fill="none"
            stroke={color}
            strokeWidth="4"
            className="opacity-20 blur-md"
          />

          {/* Main Line */}
          <path
            ref={pathRef}
            d={pathD}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points */}
          {data.map((d, i) => (
            <circle
              key={i}
              cx={getX(i)}
              cy={getY(d.value)}
              r="4"
              fill="var(--card)"
              stroke={color}
              strokeWidth="2"
              className="cursor-pointer transition-transform hover:scale-150"
              onMouseEnter={() => setHoveredPoint(d)}
              onMouseLeave={() => setHoveredPoint(null)}
            />
          ))}

          {/* Hover indicator line */}
          {hoveredPoint && (
            <line
              x1={getX(data.indexOf(hoveredPoint))}
              y1={padding}
              x2={getX(data.indexOf(hoveredPoint))}
              y2={height - padding}
              stroke={color}
              strokeWidth="1"
              strokeDasharray="4 4"
              className="opacity-50"
            />
          )}
        </svg>
      </div>

      <div className="mt-2 flex justify-between px-1 text-[10px] text-muted-foreground">
        <span>{data[0]?.date}</span>
        <span>{data[Math.floor(data.length / 2)]?.date}</span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
}
