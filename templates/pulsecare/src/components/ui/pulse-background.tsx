"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useMotionSafe } from "@/lib/motion";

export function PulseBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = !useMotionSafe();

  useEffect(() => {
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      // Create subtle pulsing rings
      gsap.to(".pulse-ring", {
        scale: 1.5,
        opacity: 0,
        duration: 4,
        stagger: {
          each: 1,
          repeat: -1,
        },
        ease: "sine.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="pulse-ring absolute h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/10"
          />
        ))}
      </div>
    </div>
  );
}
