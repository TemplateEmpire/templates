"use client";

/*
 * Audience Cluster Map — Ember's signature visualisation.
 *
 * Per the deep-research synthesis: "The audience-cluster-map is
 * Ember's signature chart. Not a generic donut. Use it on `/` hero,
 * `/dashboard` overview, `/dashboard/audiences`. Mixpanel/Amplitude
 * lean on funnels; Ember owns clusters."
 *
 * Three audience clusters mapped to Klaviyo's default-segment
 * vocabulary (Engaged 30d / At Risk / Dormant). Brand ember coral is
 * reserved for the Engaged cluster (the brand-reinforcement loop —
 * coral = revenue / engagement signals only).
 *
 * Density: 70 nodes per cluster (210 total). All three groups carry
 * identical blur(0.5px) for visual coherence — clusters differentiate
 * via colour and opacity, not sharpness. Per the 2026-05-02 review,
 * the prior version applied blur only to the active cluster which
 * read as inconsistent treatment.
 *
 * Animation discipline (fix v2):
 *   · Dot positions are static — computed once at module scope, no
 *     useEffect or useFrame mutation
 *   · No per-dot opacity ramps — they were causing flicker
 *   · No per-hero pulse rings — same flicker source
 *   · One single `cluster-breathe` CSS animation on the active
 *     cluster only (opacity 0.85 ↔ 1.0, 1.2s, ease-in-out)
 *   · Inactive clusters render at static opacity 0.75
 *   · Reduced-motion: pulse disabled, active cluster locks at 1.0
 */

interface ClusterDef {
  id: 0 | 1 | 2;
  label: string;
  meta: string;
  /** OKLCH base colour for the cluster (cluster nodes inherit) */
  color: string;
  /** Glow colour for hero nodes (alpha-tinted) */
  glow: string;
  cx: number;
  cy: number;
}

const CLUSTERS: ClusterDef[] = [
  {
    id: 0,
    label: "Engaged 30d",
    meta: "Brand-reinforcement",
    // Brand ember coral — only the engaged cluster gets the brand colour
    color: "var(--p-accent-500)",
    glow: "color-mix(in oklch, var(--p-accent-500) 55%, transparent)",
    cx: 35,
    cy: 35,
  },
  {
    id: 1,
    label: "At risk",
    meta: "12d since last open",
    // Warm amber — matches --status-bounced
    color: "var(--p-status-bounced)",
    glow: "color-mix(in oklch, var(--p-status-bounced) 50%, transparent)",
    cx: 65,
    cy: 45,
  },
  {
    id: 2,
    label: "Dormant",
    meta: "60d+ silent",
    // Cool grey — matches --p-cluster-dormant
    color: "var(--p-cluster-dormant)",
    glow: "color-mix(in oklch, var(--p-cluster-dormant) 40%, transparent)",
    cx: 50,
    cy: 70,
  },
];

function seeded(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

interface NodeDef {
  id: number;
  clusterId: 0 | 1 | 2;
  isHero: boolean;
  x: number;
  y: number;
  color: string;
  glow: string;
  size: number;
}

/* Module-level so RSC can serialise. 210 nodes / 70 per cluster.
   Dots use a Gaussian-like distribution around each cluster centre
   (sum of two seeded random samples) for tighter, more organic
   clustering than a flat uniform spread. Sizes are INTEGERS — float
   values caused a Next.js hydration mismatch because the server
   stringified to '7.95681px' while the client passed the raw number
   to the style object. Positions are static — no jitter, no animation. */
const NODES: NodeDef[] = Array.from({ length: 210 }).map((_, i) => {
  const cluster = CLUSTERS[i % 3]!;
  const isHero = i % 7 === 0;
  const dx = (seeded(i * 5) + seeded(i * 5 + 1)) * 0.5;
  const dy = (seeded(i * 5 + 2) + seeded(i * 5 + 3)) * 0.5;
  const rawSize = isHero
    ? 7 + seeded(i * 3 + 2) * 3
    : 3 + seeded(i * 3 + 2) * 2;
  return {
    id: i,
    clusterId: cluster.id,
    isHero,
    /* Spread ±12% around cluster centre. */
    x: Math.round((cluster.cx + (dx * 24 - 12)) * 100) / 100,
    y: Math.round((cluster.cy + (dy * 24 - 12)) * 100) / 100,
    color: cluster.color,
    glow: cluster.glow,
    size: Math.round(rawSize),
  };
});

const NODES_BY_CLUSTER: Record<0 | 1 | 2, NodeDef[]> = {
  0: NODES.filter((n) => n.clusterId === 0),
  1: NODES.filter((n) => n.clusterId === 1),
  2: NODES.filter((n) => n.clusterId === 2),
};

/* Inline keyframes + reduced-motion guard. Scoped via the `acm-` prefix
   so we don't collide with anything in globals.css. */
const STYLE_BLOCK = `
  .acm-cluster-active {
    opacity: 1;
  }
  @media (prefers-reduced-motion: no-preference) {
    @keyframes acm-cluster-breathe {
      0%, 100% { opacity: 0.85; }
      50%      { opacity: 1; }
    }
    .acm-cluster-active {
      animation: acm-cluster-breathe 1.2s ease-in-out infinite;
    }
  }
`;

interface AudienceClusterMapProps {
  /** Hide the legend (e.g. when wrapped in a custom panel that ships its own) */
  hideLegend?: boolean;
  /** Override the min-height on small screens */
  minHeightClass?: string;
  className?: string;
}

export function AudienceClusterMap({
  hideLegend,
  minHeightClass = "min-h-[400px]",
  className,
}: AudienceClusterMapProps = {}) {
  return (
    <div
      className={`relative w-full h-full ${minHeightClass} bg-(--muted)/20 overflow-hidden flex items-center justify-center rounded-2xl border border-(--border) ${className ?? ""}`}
    >
      <style dangerouslySetInnerHTML={{ __html: STYLE_BLOCK }} />

      {/* Radar rings — concentric guides */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30"
        aria-hidden="true"
      >
        <div className="w-[120%] aspect-square rounded-full border-[1px] border-dashed border-(--muted-fg) absolute" />
        <div className="w-[80%] aspect-square rounded-full border-[1px] border-(--border) absolute" />
        <div className="w-[40%] aspect-square rounded-full border-[1px] border-(--border) absolute" />
        <div className="w-full h-[1px] bg-(--border) absolute" />
        <div className="h-full w-[1px] bg-(--border) absolute" />
      </div>

      {/* Cluster nodes — every cluster wears identical blur(0.5px) so all
          three groups share edge softness. Active cluster (Engaged) is the
          only one that breathes; others are static at opacity 0.75. */}
      {CLUSTERS.map((cluster) => {
        const nodes = NODES_BY_CLUSTER[cluster.id];
        const isActive = cluster.id === 0;
        return (
          <div
            key={cluster.id}
            className={`absolute inset-0 pointer-events-none ${
              isActive ? "acm-cluster-active" : ""
            }`}
            style={{
              filter: "blur(0.5px)",
              opacity: isActive ? undefined : 0.75,
            }}
            aria-hidden="true"
          >
            {nodes.map((node) => (
              <div
                key={node.id}
                className="absolute group pointer-events-auto"
                style={{
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  width: `${node.size}px`,
                  height: `${node.size}px`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    backgroundColor: node.color,
                    boxShadow: `0 0 ${node.isHero ? 20 : 12}px ${node.glow}`,
                    borderWidth: node.isHero ? "1.5px" : "0",
                    borderStyle: "solid",
                    borderColor: node.color,
                  }}
                />

                {node.isHero && (
                  <div
                    className="absolute opacity-0 group-hover:opacity-100 transition-opacity duration-200 -top-14 left-1/2 -translate-x-1/2 bg-(--card) border border-(--border) px-3 py-1.5 rounded-lg whitespace-nowrap z-50 pointer-events-none shadow-xl flex flex-col items-center"
                    role="tooltip"
                  >
                    <span className="text-xs font-bold text-(--fg)">
                      {cluster.label}
                    </span>
                    <span className="text-[10px] text-(--muted-fg) uppercase tracking-[0.06em]">
                      {cluster.meta}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      })}

      {/* Legend — bottom-left, can be suppressed when ClusterMap is embedded */}
      {!hideLegend && (
        <div className="absolute bottom-4 left-4 flex flex-wrap gap-4 bg-(--card)/85 backdrop-blur-md px-4 py-2 border border-(--border) rounded-xl card-shadow-premium">
          {CLUSTERS.map((c) => (
            <div key={c.id} className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: c.color,
                  boxShadow: `0 0 10px ${c.glow}`,
                }}
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-(--fg) whitespace-nowrap">
                {c.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
