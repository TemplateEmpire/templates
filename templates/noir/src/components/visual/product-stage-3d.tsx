"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Environment, Lightformer, MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";
import { useReducedMotion } from "@/lib/motion";
import { NOIR_STAGE_COLORS } from "@/lib/tokens";

/* ─── Faceted Gemstone — Abstract luxury shape ─────────────────────────────── */

function FacetedGem({ tone, allowMotion }: { tone: string; allowMotion: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { pointer } = useThree();

  /* Derive cream/champagne tones per product tone */
  const color = useMemo(() => {
    const map: Record<string, string> = {
      champagne: NOIR_STAGE_COLORS.gem.champagne,
      ivory: NOIR_STAGE_COLORS.gem.ivory,
      rose: NOIR_STAGE_COLORS.gem.rose,
      obsidian: NOIR_STAGE_COLORS.gem.obsidian,
    };
    return map[tone] ?? map.champagne;
  }, [tone]);

  useFrame((state) => {
    /* prefers-reduced-motion: skip auto-rotation + pointer parallax entirely,
       leaving the gem at its rest pose (static frame). */
    if (!allowMotion || !meshRef.current) return;
    const t = state.clock.elapsedTime;
    /* Slow auto-rotation */
    meshRef.current.rotation.y = t * 0.15;
    meshRef.current.rotation.x = Math.sin(t * 0.08) * 0.12;
    /* Subtle mouse-follow parallax */
    meshRef.current.position.x = THREE.MathUtils.lerp(
      meshRef.current.position.x,
      pointer.x * 0.3,
      0.04,
    );
    meshRef.current.position.y = THREE.MathUtils.lerp(
      meshRef.current.position.y,
      pointer.y * 0.2,
      0.04,
    );
  });

  return (
    /* drei <Float> runs its own internal useFrame; `enabled={allowMotion}`
       early-returns that loop so the gem holds a static pose under
       prefers-reduced-motion. The MeshTransmissionMaterial's `distortion` /
       `temporalDistortion` are also time-driven (advanced by the material's
       own internal update, independent of the useFrame callbacks above), so
       they are gated to 0 under reduced motion to suppress the shader shimmer. */
    <Float
      enabled={allowMotion}
      speed={1.2}
      rotationIntensity={0.15}
      floatIntensity={0.4}
    >
      <mesh ref={meshRef} scale={1.6}>
        <icosahedronGeometry args={[1, 0]} />
        <MeshTransmissionMaterial
          color={color}
          roughness={0.08}
          thickness={1.2}
          transmission={0.92}
          chromaticAberration={0.03}
          anisotropy={0.4}
          distortion={allowMotion ? 0.1 : 0}
          distortionScale={0.2}
          temporalDistortion={allowMotion ? 0.15 : 0}
          ior={1.5}
          backside
        />
      </mesh>
    </Float>
  );
}

/* ─── Champagne particle dust ──────────────────────────────────────────────── */

/** Simple seeded PRNG to keep particle positions deterministic (avoids React purity lint). */
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function GoldenDust({ count = 120, allowMotion }: { count?: number; allowMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const rand = seededRandom(42);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 6;
      pos[i * 3 + 1] = (rand() - 0.5) * 6;
      pos[i * 3 + 2] = (rand() - 0.5) * 4;
    }
    return pos;
  }, [count]);

  useFrame((state) => {
    /* prefers-reduced-motion: skip the slow auto-rotation of the dust field. */
    if (!allowMotion || !pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.015;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.015}
        color={NOIR_STAGE_COLORS.dust}
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* ─── Studio lighting — warm key, champagne accents ────────────────────────── */

function StudioLights() {
  return (
    <>
      {/* Warm key light from above-right */}
      <directionalLight position={[4, 6, 3]} intensity={1.8} color={NOIR_STAGE_COLORS.keyLight} />
      {/* Cool fill from left */}
      <directionalLight position={[-3, 2, 4]} intensity={0.4} color={NOIR_STAGE_COLORS.fillLight} />
      {/* Warm rim from behind */}
      <pointLight position={[0, -2, -4]} intensity={0.6} color={NOIR_STAGE_COLORS.rimLight} />
      {/* Ambient base */}
      <ambientLight intensity={0.15} color={NOIR_STAGE_COLORS.ambientLight} />
    </>
  );
}

/* ─── Scene composition ────────────────────────────────────────────────────── */

function Scene({ tone, allowMotion }: { tone: string; allowMotion: boolean }) {
  return (
    <>
      <StudioLights />
      <FacetedGem tone={tone} allowMotion={allowMotion} />
      <GoldenDust allowMotion={allowMotion} />
      {/* Softboxes drawn in the scene, so no lighting file is downloaded. */}
      <Environment resolution={128} environmentIntensity={0.35}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[6, 2, 1]} color={NOIR_STAGE_COLORS.keyLight} />
        <Lightformer form="rect" intensity={1.5} position={[-4, 1, 2]} scale={[2, 5, 1]} color={NOIR_STAGE_COLORS.fillLight} />
        <Lightformer form="rect" intensity={1.5} position={[4, -1, 2]} scale={[2, 5, 1]} color={NOIR_STAGE_COLORS.rimLight} />
      </Environment>
    </>
  );
}

/* ─── Public API ───────────────────────────────────────────────────────────── */

interface ProductStage3DProps {
  tone?: string;
  className?: string;
}

export function ProductStage3D({
  tone = "champagne",
  className,
}: ProductStage3DProps) {
  /* Resolve the motion gate OUTSIDE <Canvas> — R3F does not bridge React
     context across the Canvas reconciler, so the hook is read here and the
     boolean is prop-drilled into the scene. Tri-state semantics:
       useReducedMotion() === false → motion resolved-allowed → animate
       useReducedMotion() === true  → reduce requested          → static
       useReducedMotion() === null  → unresolved (SSR/first paint) → static
     i.e. we only animate once motion is explicitly confirmed allowed. */
  const allowMotion = useReducedMotion() === false;

  return (
    <div className={className} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 40 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
      >
        <Scene tone={tone} allowMotion={allowMotion} />
      </Canvas>
    </div>
  );
}
