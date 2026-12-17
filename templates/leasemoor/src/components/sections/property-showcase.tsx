"use client";

import { MapPin } from "lucide-react";
import { PropertyArt, type PropertyArtVariant } from "@/components/ui/property-art";
import { useParallaxLayers } from "@/lib/gsap-toolkit";

const PROPERTIES: { title: string; location: string; price: string; art: PropertyArtVariant }[] = [
  {
    title: "Skyline Penthouse",
    location: "Pacific Heights, SF",
    price: "$2,850,000",
    art: "tower",
  },
  {
    title: "Riverside Loft",
    location: "Mission Bay, SF",
    price: "$1,485,000",
    art: "loft",
  },
  {
    title: "Heritage Townhouse",
    location: "Noe Valley, SF",
    price: "$3,200,000",
    art: "townhouse",
  },
];

/**
 * Property showcase with 3-layer architectural parallax.
 * Background, midground (grid overlay), and foreground (cards)
 * move at different speeds to create spatial depth.
 */
export default function PropertyShowcase() {
  const parallaxRef = useParallaxLayers({
    layers: [
      { selector: ".showcase-bg", speed: -0.3 },
      { selector: ".showcase-mid", speed: -0.15 },
      { selector: ".showcase-fg", speed: -0.05 },
    ],
  });

  return (
    <section
      ref={parallaxRef as React.RefObject<HTMLElement>}
      className="relative overflow-hidden py-28 sm:py-36"
      aria-labelledby="showcase-heading"
    >
      {/* Background layer — deep architectural gradient */}
      <div
        className="showcase-bg absolute inset-0 -z-20"
        style={{
          background:
            "linear-gradient(165deg, var(--surface-10d) 0%, var(--surface-14c) 50%, var(--surface-08b) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Midground layer — architectural grid overlay */}
      <div
        className="showcase-mid absolute inset-0 -z-10 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(var(--accent-line) 1px, transparent 1px), linear-gradient(90deg, var(--accent-line) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
        aria-hidden="true"
      />

      {/* Foreground layer — content */}
      <div className="showcase-fg relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <p
            className="text-sm font-semibold tracking-widest uppercase mb-4"
            style={{ color: "var(--brand-accent-text)" }}
          >
            Featured properties
          </p>
          <h2
            id="showcase-heading"
            className="font-display text-(length:--step-4) font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            Architectural excellence, delivered.
          </h2>
          <p
            className="mt-4 text-(length:--step-1) max-w-xl mx-auto"
            style={{ color: "var(--text-secondary)" }}
          >
            From penthouses to heritage townhouses, explore curated
            listings with immersive detail.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {PROPERTIES.map((p) => {
            return (
              <article
                key={p.title}
                className="group rounded-2xl border p-6 transition-all duration-300 hover:border-[var(--scrim-white-16)]"
                style={{
                  background: "var(--bg-surface)",
                  borderColor: "var(--scrim-white-08)",
                }}
              >
                <div className="mb-5 h-40 overflow-hidden rounded-xl">
                  <PropertyArt variant={p.art} />
                </div>
                <h3
                  className="text-base font-semibold mb-1"
                  style={{ color: "var(--text-primary)" }}
                >
                  {p.title}
                </h3>
                <p className="text-xs mb-3 flex items-center gap-1" style={{ color: "var(--text-tertiary)" }}>
                  <MapPin size={12} aria-hidden="true" />
                  {p.location}
                </p>
                <p
                  className="text-lg font-bold font-display"
                  style={{ color: "var(--brand-accent-text)" }}
                >
                  {p.price}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
