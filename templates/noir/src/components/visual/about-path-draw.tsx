"use client";

import { usePathDraw } from "@/lib/gsap-toolkit/use-path-draw";

/**
 * Decorative SVG divider with scroll-triggered path draw animation.
 * Used on the About / Brand page.
 */
export function AboutPathDraw() {
  const svgRef = usePathDraw({ duration: 2, ease: "power3.inOut" });

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="my-6 h-10 w-full max-w-sm"
      aria-hidden="true"
    >
      <path
        d="M0 20 C80 5, 160 35, 240 20 S360 5, 400 20"
        stroke="var(--p-accent-400)"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M0 24 C100 38, 200 8, 300 24 S380 36, 400 24"
        stroke="var(--glow-edge)"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
