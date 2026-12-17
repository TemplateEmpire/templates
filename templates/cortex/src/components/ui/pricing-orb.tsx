/* eslint-disable react-hooks/set-state-in-effect -- Sync reduced-motion preference on mount */
"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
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

function FloatingOrb() {
  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.8}>
      <mesh>
        <sphereGeometry args={[1.2, 32, 32]} />
        <MeshDistortMaterial
          color={CORTEX_VISUAL_COLORS.violet}
          transparent
          opacity={0.1}
          distort={0.25}
          speed={1.2}
          roughness={0.2}
        />
      </mesh>
    </Float>
  );
}

export function PricingOrb() {
  const reduced = useReducedMotion();

  if (reduced) return null;

  return (
    <Suspense fallback={null}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        dpr={[1, 1.5]}
        style={{ pointerEvents: "none" }}
      >
        <ambientLight intensity={0.3} />
        <directionalLight position={[2, 2, 3]} intensity={0.2} color={CORTEX_VISUAL_COLORS.violetSoft} />
        <FloatingOrb />
      </Canvas>
    </Suspense>
  );
}
