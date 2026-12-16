"use client";

/*
 * SafetyRadar — 5-axis SVG radar chart (no chart library).
 *
 * Rendered as two polygons: a faint grid of concentric pentagons for reference,
 * and a filled polygon per driver. Scores are 0–100 mapped to the radius at each
 * axis.
 */

interface RadarMetrics {
  speed: number;
  fuel: number;
  pod: number;
  cornering: number;
  idling: number;
}

const AXES: { key: keyof RadarMetrics; label: string }[] = [
  { key: "speed", label: "Speed" },
  { key: "fuel", label: "Fuel" },
  { key: "pod", label: "POD" },
  { key: "cornering", label: "Cornering" },
  { key: "idling", label: "Idling" },
];

const SIZE = 360;
const CENTER = SIZE / 2;
const MAX_RADIUS = 130;

function axisPoint(i: number, value: number): { x: number; y: number } {
  // -90° to start at top, then CW around.
  const angle = (-Math.PI / 2) + (i / AXES.length) * Math.PI * 2;
  const r = (value / 100) * MAX_RADIUS;
  return {
    x: CENTER + Math.cos(angle) * r,
    y: CENTER + Math.sin(angle) * r,
  };
}

function labelPoint(i: number): { x: number; y: number; anchor: "start" | "middle" | "end" } {
  const angle = (-Math.PI / 2) + (i / AXES.length) * Math.PI * 2;
  const r = MAX_RADIUS + 22;
  const x = CENTER + Math.cos(angle) * r;
  const y = CENTER + Math.sin(angle) * r;
  const cos = Math.cos(angle);
  const anchor: "start" | "middle" | "end" =
    cos > 0.25 ? "start" : cos < -0.25 ? "end" : "middle";
  return { x, y, anchor };
}

export function SafetyRadar({ metrics }: { metrics: RadarMetrics }) {
  const dataPoints = AXES.map((a, i) => axisPoint(i, metrics[a.key]));
  const dataPath = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  // Grid rings at 20/40/60/80/100.
  const gridRings = [20, 40, 60, 80, 100].map((pct) =>
    AXES.map((_, i) => {
      const p = axisPoint(i, pct);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(" "),
  );

  return (
    <div className="flex items-center justify-center">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="size-full max-w-[360px]"
        role="img"
        aria-label="5-axis safety radar"
      >
        {/* Concentric grid polygons */}
        {gridRings.map((pts, idx) => (
          <polygon
            key={idx}
            points={pts}
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth="1"
            opacity={idx === gridRings.length - 1 ? 0.4 : 0.22}
          />
        ))}

        {/* Axis spokes */}
        {AXES.map((_, i) => {
          const p = axisPoint(i, 100);
          return (
            <line
              key={i}
              x1={CENTER}
              y1={CENTER}
              x2={p.x}
              y2={p.y}
              stroke="var(--border-subtle)"
              strokeWidth="1"
              opacity="0.25"
            />
          );
        })}

        {/* Data polygon */}
        <polygon
          points={dataPath}
          fill="var(--accent)"
          fillOpacity="0.22"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {dataPoints.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="4"
            fill="var(--accent)"
            stroke="var(--bg-surface)"
            strokeWidth="2"
          />
        ))}

        {/* Axis labels */}
        {AXES.map((a, i) => {
          const lp = labelPoint(i);
          return (
            <g key={a.key}>
              <text
                x={lp.x}
                y={lp.y}
                textAnchor={lp.anchor}
                dominantBaseline="middle"
                fontSize="11"
                fontFamily="system-ui"
                fontWeight="600"
                fill="var(--text-primary)"
              >
                {a.label}
              </text>
              <text
                x={lp.x}
                y={lp.y + 14}
                textAnchor={lp.anchor}
                dominantBaseline="middle"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
                fill="var(--text-tertiary)"
              >
                {metrics[a.key]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
