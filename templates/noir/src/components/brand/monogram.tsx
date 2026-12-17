"use client";

import type React from "react";
import { cn } from "@/lib/utils";
import { usePathDraw } from "@/lib/gsap-toolkit";

export function Monogram({ className, animated = false }: { className?: string; animated?: boolean }) {
  const pathRef = usePathDraw({
    duration: 3,
    ease: "power2.inOut",
    scrollTrigger: animated,
  });

  return (
    <svg
      ref={animated ? (pathRef as React.RefObject<SVGSVGElement>) : undefined}
      className={cn("h-8 w-8", className)}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="54" height="54" stroke="currentColor" strokeOpacity="0.6" />
      <path
        d="M14 42L28 12L42 42"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
      <path
        d="M19 31H37"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="square"
      />
      <path
        d="M17 42V16L39 42V16"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
