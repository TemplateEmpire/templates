"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

interface ScrollRevealProps {
  children: ReactNode;
  /** CSS class for direct children to stagger (omit for single-element reveal) */
  staggerClass?: string;
  /** Stagger delay between children in seconds */
  stagger?: number;
  /** Y offset in px */
  y?: number;
  /** Duration in seconds */
  duration?: number;
  /** Extra className on the wrapper div */
  className?: string;
}

export function ScrollReveal({
  children,
  staggerClass,
  stagger = 0.08,
  y = 24,
  duration = 0.5,
  className,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const targets = staggerClass
        ? gsap.utils.toArray<HTMLElement>(`.${staggerClass}`, ref.current)
        : [ref.current];

      gsap.fromTo(
        targets,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration,
          stagger: staggerClass ? stagger : 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 88%",
            toggleActions: "play none none none",
          },
        },
      );
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
