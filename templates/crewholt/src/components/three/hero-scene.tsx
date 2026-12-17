"use client";

import { useRef, useMemo, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Line } from "@react-three/drei";
import * as THREE from "three";
import { SCENE_COLORS } from "@/lib/tokens";

/**
 * Read prefers-reduced-motion in a way that survives SSR and updates
 * if the user toggles the OS setting while the page is open. Uses
 * useSyncExternalStore so we don't trigger cascading renders from an
 * effect (react-hooks/set-state-in-effect).
 */
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
}

/* ─── Floating Node ────────────────────────────────────────────── */

interface NodeProps {
  position: [number, number, number];
  scale: number;
  speed: number;
  color: string;
  geometry: "icosahedron" | "octahedron" | "torus";
  distort?: number;
}

function FloatingNode({ position, scale, speed, color, geometry, distort = 0.25 }: NodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime * speed;
    meshRef.current.rotation.x = Math.sin(t * 0.3) * 0.15;
    meshRef.current.rotation.y = Math.cos(t * 0.2) * 0.2;
  });

  return (
    <Float speed={speed * 1.2} rotationIntensity={0.3} floatIntensity={0.5}>
      <mesh ref={meshRef} position={position} scale={scale}>
        {geometry === "icosahedron" && <icosahedronGeometry args={[1, 1]} />}
        {geometry === "octahedron" && <octahedronGeometry args={[1, 0]} />}
        {geometry === "torus" && <torusGeometry args={[1, 0.35, 16, 32]} />}
        <MeshDistortMaterial
          color={color}
          transparent
          opacity={0.18}
          roughness={0.6}
          metalness={0.1}
          distort={distort}
          speed={speed * 1.5}
        />
      </mesh>
    </Float>
  );
}

/* ─── Connection Lines ─────────────────────────────────────────── */

function ConnectionLines() {
  const ref = useRef<THREE.Group>(null);
  const points = useMemo(() => {
    const pts: Array<[THREE.Vector3, THREE.Vector3]> = [
      [new THREE.Vector3(-3, 1.5, -1), new THREE.Vector3(-0.5, 0, 0.5)],
      [new THREE.Vector3(3.2, 1, -0.8), new THREE.Vector3(0.6, -0.5, 0.3)],
      [new THREE.Vector3(-2, -1.5, -0.5), new THREE.Vector3(0.3, 0.2, 0.2)],
      [new THREE.Vector3(2.5, -1.2, -1), new THREE.Vector3(-0.3, 0.5, 0.1)],
    ];
    return pts;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
  });

  return (
    <group ref={ref}>
      {points.map(([start, end], i) => {
        const curve = new THREE.QuadraticBezierCurve3(
          start,
          new THREE.Vector3(
            (start.x + end.x) / 2,
            (start.y + end.y) / 2 + 0.8,
            (start.z + end.z) / 2 - 0.5
          ),
          end
        );
        const linePoints = curve.getPoints(32);
        return (
          <Line
            key={i}
            points={linePoints}
            color={SCENE_COLORS.line}
            transparent
            opacity={0.08}
            lineWidth={1}
          />
        );
      })}
    </group>
  );
}

/* ─── Scene Content ────────────────────────────────────────────── */

function SceneContent() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 4, 4]} intensity={0.3} />

      {/* Rose / brand accent nodes — HR "people network" concept */}
      <FloatingNode position={[-3.2, 1.4, -1.5]} scale={0.7} speed={0.6} color={SCENE_COLORS.nodes[0]} geometry="icosahedron" distort={0.3} />
      <FloatingNode position={[3.5, 1.0, -2.0]} scale={0.55} speed={0.8} color={SCENE_COLORS.nodes[1]} geometry="octahedron" distort={0.2} />
      <FloatingNode position={[-2.0, -1.5, -1.0]} scale={0.45} speed={0.7} color={SCENE_COLORS.nodes[2]} geometry="torus" distort={0.15} />
      <FloatingNode position={[2.8, -1.3, -1.8]} scale={0.5} speed={0.5} color={SCENE_COLORS.nodes[3]} geometry="icosahedron" distort={0.25} />
      <FloatingNode position={[0.3, 2.0, -2.5]} scale={0.35} speed={0.9} color={SCENE_COLORS.nodes[4]} geometry="octahedron" distort={0.2} />
      <FloatingNode position={[-0.8, -2.2, -1.2]} scale={0.4} speed={0.65} color={SCENE_COLORS.nodes[5]} geometry="torus" distort={0.15} />

      <ConnectionLines />
    </>
  );
}

/* ─── Exported Canvas ──────────────────────────────────────────── */

export function HeroScene() {
  const reduced = usePrefersReducedMotion();
  // Respect prefers-reduced-motion: skip the R3F scene entirely so we
  // don't run useFrame loops, Float drift, or the MeshDistortMaterial
  // shader animation. The hero still has the static OrbBg / AmbientGlow
  // gradient layers behind it.
  if (reduced) return null;
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 42 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ background: "transparent", pointerEvents: "none" }}
    >
      <SceneContent />
    </Canvas>
  );
}
