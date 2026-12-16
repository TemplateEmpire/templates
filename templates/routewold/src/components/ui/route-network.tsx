import { cn } from "@/lib/utils";

interface RouteNetworkProps {
  className?: string;
  /** Seconds for the slowest vehicle to finish its route. */
  duration?: number;
}

/* Roads between depots, drawn on a 500 by 400 grid. */
const ROUTES = [
  { d: "M40 320 C120 300 130 220 210 210 S330 150 460 170", lap: 1 },
  { d: "M70 90 C130 100 160 170 210 210 S260 330 340 345", lap: 0.8 },
  { d: "M210 210 C260 190 290 110 350 70 S430 50 470 40", lap: 0.65 },
  { d: "M40 320 C120 350 240 370 340 345 S450 280 460 170", lap: 0.9 },
  { d: "M70 90 C150 50 250 40 350 70", lap: 0.55 },
] as const;

const DEPOTS = [
  [40, 320],
  [70, 90],
  [210, 210],
  [340, 345],
  [350, 70],
  [460, 170],
] as const;

const STYLES = `
.route-vehicle { display: none; }
@media (prefers-reduced-motion: no-preference) {
  .route-vehicle { display: block; animation: route-drive ease-in-out infinite alternate; }
}
@keyframes route-drive { from { offset-distance: 0%; } to { offset-distance: 100%; } }
`;

/**
 * A small road network with vehicles moving between depots. Plain SVG and CSS
 * motion paths, so it needs no JavaScript. With reduced motion the vehicles are
 * hidden and the map stays still.
 */
export function RouteNetwork({ className, duration = 18 }: RouteNetworkProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 500 400"
      preserveAspectRatio="xMidYMid slice"
      className={cn("pointer-events-none h-full w-full", className)}
    >
      <style>{STYLES}</style>
      {ROUTES.map(({ d }) => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke="var(--border-default)" strokeWidth="7" opacity="0.5" />
          <path d={d} stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="2 8" opacity="0.7" />
        </g>
      ))}
      {DEPOTS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="13" fill="var(--accent)" opacity="0.14" />
          <circle cx={x} cy={y} r="5" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="2" />
        </g>
      ))}
      {ROUTES.map(({ d, lap }, index) => (
        <rect
          key={d}
          className="route-vehicle"
          x="-6"
          y="-3"
          width="12"
          height="6"
          rx="2"
          fill={index % 2 ? "var(--alert-warning)" : "var(--accent)"}
          style={{
            offsetPath: `path("${d}")`,
            animationDuration: `${duration * lap}s`,
            animationDelay: `${-index * 3}s`,
          }}
        />
      ))}
    </svg>
  );
}
