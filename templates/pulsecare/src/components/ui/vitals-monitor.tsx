"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useMotionSafe } from "@/lib/motion";

interface VitalsMonitorProps {
  className?: string;
  color?: string;
  speed?: number;
  points?: number;
}

export function VitalsMonitor({
  className = "",
  color = "var(--vital-hr, var(--viz-red))",
  speed = 1.5,
  points = 20,
}: VitalsMonitorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const prefersReduced = !useMotionSafe();

  useEffect(() => {
    if (prefersReduced || !pathRef.current) return;

    const path = pathRef.current;
    const width = 200;
    const height = 40;
    const spacing = width / (points - 1);
    
    // Create baseline points
    const pts = Array.from({ length: points }).map((_, i) => ({
      x: i * spacing,
      y: height / 2,
    }));

    const updatePath = () => {
      const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
      path.setAttribute("d", d);
    };

    // Animate points to create a "live" feel
    const tl = gsap.timeline({ repeat: -1 });

    pts.forEach((p, i) => {
      // Create a heartbeat-like pulse that travels across
      tl.to(p, {
        y: (i % 8 === 0) ? (height * 0.2) : (i % 8 === 1) ? (height * 0.8) : (height / 2),
        duration: 0.1,
        ease: "power2.inOut",
        onUpdate: updatePath,
      }, i * (speed / points));
      
      tl.to(p, {
        y: height / 2,
        duration: 0.2,
        ease: "power2.inOut",
        onUpdate: updatePath,
      }, i * (speed / points) + 0.15);
    });

    return () => {
      tl.kill();
    };
  }, [prefersReduced, points, speed]);

  return (
    <div ref={containerRef} className={`relative h-10 w-full overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 200 40"
        className="h-full w-full"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          ref={pathRef}
          d="M 0 20 L 200 20"
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-80"
        />
        {/* Faint grid background */}
        <defs>
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5" className="opacity-10" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  );
}
