"use client";

import { useRef, useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { MapPin, Bed, Bath } from "lucide-react";
import { PropertyArt, type PropertyArtVariant } from "@/components/ui/property-art";

interface PropertyCard {
  id: string;
  address: string;
  area: string;
  price: string;
  beds: number;
  baths: number;
  sqft: number;
  tag: "New listing" | "Price drop" | "Under offer";
  tagColor: string;
  bgColor: string;
  art: PropertyArtVariant;
}

const PROPERTIES: PropertyCard[] = [
  {
    id: "p1",
    address: "14 Meridian Rise",
    area: "Canary Wharf, E14",
    price: "£875,000",
    beds: 3,
    baths: 2,
    sqft: 1240,
    tag: "New listing",
    tagColor: "var(--status-success-bright)",
    bgColor: "var(--glow-success-bright-faint)",
    art: "tower",
  },
  {
    id: "p2",
    address: "7 Archway Court",
    area: "Shoreditch, E1",
    price: "£1,195,000",
    beds: 4,
    baths: 3,
    sqft: 1780,
    tag: "Price drop",
    tagColor: "var(--status-info-tag)",
    bgColor: "var(--glow-info-tag-faint)",
    art: "loft",
  },
  {
    id: "p3",
    address: "3 Kensington Gate",
    area: "South Kensington, SW7",
    price: "£2,450,000",
    beds: 5,
    baths: 4,
    sqft: 2640,
    tag: "Under offer",
    tagColor: "var(--status-danger-tag)",
    bgColor: "var(--glow-danger-tag-faint)",
    art: "townhouse",
  },
];

/**
 * Auto-advancing property card carousel using Motion's animate() for smooth
 * slide transitions. Respects prefers-reduced-motion by disabling auto-advance.
 */
export function HeroPropertyCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const CARD_WIDTH = 272; // px, matches w-68 below
    const GAP = 16;

    function advance() {
      if (!trackRef.current) return;
      // The list is rendered twice. After a full set, jump back to the start
      // (it looks identical) so the track never runs out of cards.
      if (indexRef.current === PROPERTIES.length) {
        indexRef.current = 0;
        gsap.set(trackRef.current, { x: 0 });
      }
      indexRef.current += 1;
      const offset = indexRef.current * (CARD_WIDTH + GAP);
      gsap.to(trackRef.current, {
        x: -offset,
        duration: 0.65,
        ease: "power2.inOut",
      });
      timerRef.current = setTimeout(advance, 2800);
    }

    timerRef.current = setTimeout(advance, 2400);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div
      className="relative overflow-hidden rounded-xl"
      style={{ width: "100%", maxWidth: 580 }}
      role="region"
      aria-label="Property listing carousel"
    >
      <div
        ref={trackRef}
        className="flex gap-4 will-change-transform"
        style={{ width: "max-content" }}
      >
        {[...PROPERTIES, ...PROPERTIES].map((p, i) => (
          <article
            key={`${p.id}-${i}`}
            aria-hidden={i >= PROPERTIES.length || undefined}
            className="shrink-0 w-[272px] rounded-xl border border-(--border-default) bg-(--bg-surface) overflow-hidden"
            aria-label={`${p.address}, ${p.price}`}
          >
            <div className="h-36">
              <PropertyArt variant={p.art} />
            </div>

            <div className="p-4">
              {/* Tag */}
              <span
                className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full mb-2"
                style={{
                  color: p.tagColor,
                  background: p.bgColor,
                }}
              >
                {p.tag}
              </span>

              <p className="text-sm font-semibold text-(--text-primary) leading-snug">
                {p.address}
              </p>
              <p className="flex items-center gap-1 text-xs text-(--text-tertiary) mt-0.5">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                {p.area}
              </p>

              <p
                className="mt-3 font-bold text-(--text-primary)"
                style={{ fontSize: "var(--step-2)" }}
              >
                {p.price}
              </p>

              <div className="mt-2 flex items-center gap-3 text-xs text-(--text-secondary)">
                <span className="flex items-center gap-1">
                  <Bed className="h-3 w-3" aria-hidden="true" />
                  {p.beds}
                </span>
                <span className="flex items-center gap-1">
                  <Bath className="h-3 w-3" aria-hidden="true" />
                  {p.baths}
                </span>
                <span>{p.sqft.toLocaleString("en-US")} sq ft</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
