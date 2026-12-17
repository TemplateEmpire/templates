"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useReducedMotion } from "@/lib/motion";
import { CORTEX_VISUAL_COLORS } from "@/lib/tokens";

/* Three sine waves travel over the sphere at different speeds. Their sum moves
 * each point along its normal, which gives a slow liquid wobble without noise. */
const VERTEX = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormalView;
  varying vec3 vView;
  varying float vWave;

  void main() {
    float wave = sin(position.y * 2.6 + uTime * 0.9)
      + sin(position.x * 3.1 - uTime * 0.7) * 0.8
      + sin((position.z + position.y) * 4.3 + uTime * 1.3) * 0.4;
    vWave = wave / 2.2;

    vec4 viewPosition = modelViewMatrix * vec4(position + normal * vWave * 0.13, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vView = normalize(-viewPosition.xyz);
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uRim;
  varying vec3 vNormalView;
  varying vec3 vView;
  varying float vWave;

  void main() {
    float edge = 1.0 - clamp(dot(vNormalView, vView), 0.0, 1.0);
    vec3 body = mix(uDeep, uMid, smoothstep(-0.9, 0.9, vWave + vNormalView.y * 0.6));
    vec3 colour = mix(body, uRim, smoothstep(0.35, 1.0, edge));
    gl_FragColor = vec4(colour, 0.96);
    #include <colorspace_fragment>
  }
`;

/** Orbit radius, tilt and speed of each ring around the core. */
const RINGS = [
  { radius: 1.75, tilt: [1.25, 0.2, 0], speed: 0.35 },
  { radius: 1.95, tilt: [1.7, -0.5, 0], speed: -0.25 },
] as const;

function Core() {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(CORTEX_VISUAL_COLORS.violetDeep) },
      uMid: { value: new THREE.Color(CORTEX_VISUAL_COLORS.violet) },
      uRim: { value: new THREE.Color(CORTEX_VISUAL_COLORS.violetSoft) },
    }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const time = material.current?.uniforms.uTime;
    if (time) time.value = t;
    if (group.current) group.current.rotation.y = t * 0.15;
  });

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1.25, 48]} />
        <shaderMaterial
          ref={material}
          vertexShader={VERTEX}
          fragmentShader={FRAGMENT}
          uniforms={uniforms}
          transparent
        />
      </mesh>
    </group>
  );
}

function Ring({ radius, tilt, speed }: (typeof RINGS)[number]) {
  const spin = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (spin.current) spin.current.rotation.z = clock.elapsedTime * speed;
  });
  return (
    <group rotation={[tilt[0], tilt[1], tilt[2]]}>
      <group ref={spin}>
        <mesh>
          <torusGeometry args={[radius, 0.008, 8, 96]} />
          <meshBasicMaterial color={CORTEX_VISUAL_COLORS.violetLight} transparent opacity={0.45} />
        </mesh>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial color={CORTEX_VISUAL_COLORS.cyan} />
        </mesh>
      </group>
    </group>
  );
}

interface CoreOrbProps {
  /** Width and height in pixels. */
  size?: number;
  className?: string;
}

/** Animated violet core with two orbiting agents. A still gradient replaces it under reduced motion. */
export function CoreOrb({ size = 280, className }: CoreOrbProps) {
  const animate = useReducedMotion() === false;
  return (
    <div className={className} style={{ width: size, height: size }} aria-hidden="true">
      {animate ? (
        <Canvas
          camera={{ position: [0, 0, 5.4], fov: 42 }}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
          dpr={[1, 1.5]}
          style={{ pointerEvents: "none" }}
        >
          <Core />
          {RINGS.map((ring) => (
            <Ring key={ring.radius} {...ring} />
          ))}
        </Canvas>
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <div
            className="h-3/5 w-3/5 rounded-full"
            style={{
              background: `radial-gradient(circle at 40% 35%, ${CORTEX_VISUAL_COLORS.violetSoft}, ${CORTEX_VISUAL_COLORS.violet} 50%, ${CORTEX_VISUAL_COLORS.violetDeep})`,
              boxShadow: CORTEX_VISUAL_COLORS.ballShadow,
            }}
          />
        </div>
      )}
    </div>
  );
}
