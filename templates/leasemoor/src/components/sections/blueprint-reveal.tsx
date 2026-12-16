"use client";

import { usePathDraw } from "@/lib/gsap-toolkit";

/**
 * Architectural blueprint SVG that draws in on scroll.
 * Uses usePathDraw from gsap-toolkit to animate each stroke.
 * The `blueprint-reveal` CSS class adds a subtle glow after the draw completes.
 */
export default function BlueprintReveal() {
  const svgRef = usePathDraw({ duration: 1.8, ease: "power2.inOut" });

  return (
    <section
      className="py-24 sm:py-32 px-4"
      style={{ background: "var(--bg-deep)" }}
      aria-labelledby="blueprint-heading"
    >
      <div className="mx-auto max-w-4xl">
        <div className="text-center mb-14">
          <p
            className="text-sm font-semibold tracking-widest uppercase mb-4"
            style={{ color: "var(--brand-accent-text)" }}
          >
            Floor plan preview
          </p>
          <h2
            id="blueprint-heading"
            className="font-display text-(length:--step-4) font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            See every detail before you visit.
          </h2>
          <p
            className="mt-4 text-(length:--step-1) max-w-lg mx-auto"
            style={{ color: "var(--text-secondary)" }}
          >
            Interactive floor plans draw in as you scroll, giving buyers
            a spatial feel before the first showing.
          </p>
        </div>

        {/* Blueprint SVG — floor plan outline */}
        <div className="blueprint-reveal mx-auto max-w-2xl rounded-2xl border p-8"
          style={{
            background: "var(--bg-surface)",
            borderColor: "var(--scrim-white-08)",
          }}
        >
          <svg
            ref={svgRef}
            viewBox="0 0 600 400"
            fill="none"
            className="w-full h-auto"
            aria-label="Architectural floor plan outline"
            role="img"
          >
            {/* Outer walls */}
            <rect
              x="20" y="20" width="560" height="360"
              stroke="var(--brand-accent)" strokeWidth="2" rx="4"
            />

            {/* Living room */}
            <rect
              x="20" y="20" width="300" height="200"
              stroke="var(--brand-accent)" strokeWidth="1.5"
            />
            {/* Kitchen */}
            <rect
              x="320" y="20" width="260" height="200"
              stroke="var(--brand-accent)" strokeWidth="1.5"
            />

            {/* Bedroom 1 */}
            <rect
              x="20" y="220" width="200" height="160"
              stroke="var(--brand-secondary)" strokeWidth="1.5"
            />
            {/* Bedroom 2 */}
            <rect
              x="220" y="220" width="180" height="160"
              stroke="var(--brand-secondary)" strokeWidth="1.5"
            />
            {/* Bathroom */}
            <rect
              x="400" y="220" width="180" height="160"
              stroke="var(--accent-line)" strokeWidth="1.5"
            />

            {/* Interior doorways — arcs */}
            <path
              d="M 150 220 Q 150 200 170 200"
              stroke="var(--brand-accent)" strokeWidth="1" strokeDasharray="4 3"
            />
            <path
              d="M 320 120 Q 320 100 340 100"
              stroke="var(--brand-accent)" strokeWidth="1" strokeDasharray="4 3"
            />
            <path
              d="M 310 380 Q 310 360 330 360"
              stroke="var(--brand-secondary)" strokeWidth="1" strokeDasharray="4 3"
            />

            {/* Kitchen island */}
            <rect
              x="400" y="80" width="100" height="60"
              stroke="var(--accent-line)" strokeWidth="1" rx="6"
            />

            {/* Bathroom fixtures — tub outline */}
            <rect
              x="440" y="280" width="100" height="50"
              stroke="var(--accent-line)" strokeWidth="1" rx="12"
            />

            {/* Window markers on exterior walls */}
            <line x1="80" y1="20" x2="160" y2="20" stroke="var(--status-active)" strokeWidth="3" />
            <line x1="380" y1="20" x2="500" y2="20" stroke="var(--status-active)" strokeWidth="3" />
            <line x1="60" y1="380" x2="140" y2="380" stroke="var(--status-active)" strokeWidth="3" />
            <line x1="250" y1="380" x2="340" y2="380" stroke="var(--status-active)" strokeWidth="3" />

            {/* Diagonal dimension lines */}
            <line
              x1="20" y1="12" x2="320" y2="12"
              stroke="var(--text-tertiary)" strokeWidth="0.5" strokeDasharray="2 2"
            />
            <line
              x1="8" y1="20" x2="8" y2="220"
              stroke="var(--text-tertiary)" strokeWidth="0.5" strokeDasharray="2 2"
            />
          </svg>

          {/* Room labels (static, visible after draw) */}
          <div className="mt-6 flex flex-wrap gap-4 justify-center text-xs font-medium" style={{ color: "var(--text-tertiary)" }}>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: "var(--brand-accent)" }} />
              Living &amp; Kitchen
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: "var(--brand-secondary)" }} />
              Bedrooms
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: "var(--accent-line)" }} />
              Bathroom &amp; Fixtures
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
