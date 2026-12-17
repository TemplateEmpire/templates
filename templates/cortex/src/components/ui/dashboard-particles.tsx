/* eslint-disable react-hooks/set-state-in-effect -- Sync reduced-motion preference on mount */
"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { CORTEX_VISUAL_COLORS } from "@/lib/tokens";

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mql.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);
  return reduced;
}

function ParticleField() {
  return (
    <Sparkles
      count={30}
      size={2}
      speed={0.2}
      color={CORTEX_VISUAL_COLORS.violet}
      opacity={0.25}
      scale={[16, 10, 4]}
      noise={0.4}
    />
  );
}

export function DashboardParticles() {
  const reduced = useReducedMotion();

  if (reduced) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      <Suspense fallback={null}>
        <Canvas
          camera={{ position: [0, 0, 8], fov: 50 }}
          gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
          dpr={[1, 1.5]}
          style={{ pointerEvents: "none" }}
        >
          <ParticleField />
        </Canvas>
      </Suspense>
    </div>
  );
}
