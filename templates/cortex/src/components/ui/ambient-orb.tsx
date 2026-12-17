/* eslint-disable react-hooks/set-state-in-effect -- Sync reduced-motion preference on mount */
"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { MeshDistortMaterial } from "@react-three/drei";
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

function NoiseSphere() {
  return (
    <mesh>
      <icosahedronGeometry args={[1.6, 32]} />
      <MeshDistortMaterial
        color={CORTEX_VISUAL_COLORS.cyan}
        emissive={CORTEX_VISUAL_COLORS.violet}
        emissiveIntensity={0.15}
        transparent
        opacity={0.12}
        distort={0.35}
        speed={0.8}
        roughness={0.3}
      />
    </mesh>
  );
}

export function AmbientOrb() {
  const reduced = useReducedMotion();

  if (reduced) return null;

  return (
    <Suspense fallback={null}>
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        dpr={[1, 1.5]}
        style={{ pointerEvents: "none" }}
      >
        <ambientLight intensity={0.2} />
        <directionalLight position={[2, 1, 3]} intensity={0.3} color={CORTEX_VISUAL_COLORS.cyan} />
        <NoiseSphere />
      </Canvas>
    </Suspense>
  );
}
