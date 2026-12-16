'use client';

import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import * as THREE from 'three';
import { GLOBE } from '@/lib/tokens';

extend({ Line_: THREE.Line });

/** Resolve a CSS custom property through the browser colour parser.
 *  Canvas normalises supported colour syntaxes into WebGL-safe hex. */
function resolveCssColor(cssVar: string, fallback: string): string {
  if (typeof document === 'undefined') return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
  if (!raw) return fallback;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return fallback;
  ctx.fillStyle = fallback;
  ctx.fillStyle = raw;
  const resolved = ctx.fillStyle;
  return typeof resolved === 'string' && resolved.startsWith('#') ? resolved : fallback;
}

/* ── Lat/lng → unit-sphere position ─────────────────────────────── */
function ll(lat: number, lng: number, r: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta),
  );
}

const CITIES = [
  { lat: 40.7,  lng: -74.0  },  //  0 New York
  { lat: 51.5,  lng:  -0.1  },  //  1 London
  { lat:  1.3,  lng: 103.8  },  //  2 Singapore
  { lat: -33.9, lng: 151.2  },  //  3 Sydney
  { lat: -23.5, lng: -46.6  },  //  4 São Paulo
  { lat: 25.2,  lng:  55.3  },  //  5 Dubai
  { lat: 35.7,  lng: 139.7  },  //  6 Tokyo
  { lat: 37.8,  lng:-122.4  },  //  7 San Francisco
  { lat: 55.8,  lng:  37.6  },  //  8 Moscow
  { lat: 19.1,  lng:  72.9  },  //  9 Mumbai
  { lat: -1.3,  lng:  36.8  },  // 10 Nairobi
  { lat:  6.5,  lng:   3.4  },  // 11 Lagos
  { lat: 64.1,  lng: -21.9  },  // 12 Reykjavik
  { lat:-36.8,  lng: 174.8  },  // 13 Auckland
] as const;

const SCOPE_1_FALLBACK = {
  light: GLOBE.scopeFallbackLight,
  dark: GLOBE.scopeFallbackDark,
} as const;

/* Arcs connecting well-separated pairs */
const ARCS: [number, number][] = [
  [0,1],[0,4],[0,7],              // NY → London, São Paulo, SF
  [1,8],[1,5],[1,11],             // London → Moscow, Dubai, Lagos
  [2,6],[2,9],[2,3],              // Singapore → Tokyo, Mumbai, Sydney
  [5,9],[5,10],                   // Dubai → Mumbai, Nairobi
  [7,6],[7,12],                   // SF → Tokyo, Reykjavik
  [3,13],[4,11],                  // Sydney → Auckland, São Paulo → Lagos
  [8,5],[10,11],                  // Moscow → Dubai, Nairobi → Lagos
  [12,1],[13,2],                  // Reykjavik → London, Auckland → Singapore
];

const R = 1.5;

/* ── Connection arc — draws from A→B then fades, repeats ─────────── */
function Arc({ from, to, index, darkMode }: { from: THREE.Vector3; to: THREE.Vector3; index: number; darkMode: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const curve = useMemo(() => {
    const mid = from.clone().add(to).multiplyScalar(0.5).normalize().multiplyScalar(R * 1.15);
    return new THREE.QuadraticBezierCurve3(from, mid, to);
  }, [from, to]);
  const totalPoints = 64;
  const maxOpacity = darkMode ? 0.45 : 0.7;

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const phase = ((t * 0.2 + index * 0.15) % 1);
    let drawCount: number;
    let opacity: number;

    if (phase < 0.5) {
      const p = phase / 0.5;
      drawCount = Math.floor(p * totalPoints);
      opacity = maxOpacity;
    } else if (phase < 0.7) {
      drawCount = totalPoints;
      opacity = maxOpacity;
    } else {
      const p = (phase - 0.7) / 0.3;
      drawCount = totalPoints;
      opacity = maxOpacity * (1 - p);
    }

    const geo = meshRef.current.geometry;
    if (geo.index) {
      geo.setDrawRange(0, Math.max(0, (drawCount / totalPoints) * (geo.index.count)));
    } else {
      geo.setDrawRange(0, drawCount * 6);
    }
    (meshRef.current.material as THREE.MeshBasicMaterial).opacity = opacity;
  });

  // resolveCssColor mutates document.body (appends/removes a probe span) to read
  // the computed CSS value. That is impure and not allowed during render, so we
  // seed state with the safe hex fallback and resolve the actual colour in an
  // effect post-mount.
  const [color, setColor] = useState<string>(darkMode ? SCOPE_1_FALLBACK.dark : SCOPE_1_FALLBACK.light);
  useEffect(() => {
    setColor(resolveCssColor('--scope-1', darkMode ? SCOPE_1_FALLBACK.dark : SCOPE_1_FALLBACK.light));
  }, [darkMode]);

  return (
    <mesh ref={meshRef}>
      <tubeGeometry args={[curve, totalPoints, 0.004, 5, false]} />
      <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

/* ── Data point with sphere glow ────────────────────────────────── */

/* ── Stars ───────────────────────────────────────────────────────── */
function Stars() {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      const r = 8 + Math.random() * 12;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);
  // manually created BufferGeometry must be disposed on unmount to
  // prevent GPU memory leak when Canvas tree remounts (route nav, HMR).
  useEffect(() => () => { geo.dispose(); }, [geo]);
  return (
    <points geometry={geo}>
      <pointsMaterial size={0.02} color={GLOBE.star} transparent opacity={0.5} depthWrite={false} />
    </points>
  );
}

/* ── Globe assembly ─────────────────────────────────────────────── */
function Globe({ darkMode }: { darkMode: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const cityPositions = useMemo(() => CITIES.map(c => ll(c.lat, c.lng, R)), []);

  const [scopeColor, setScopeColor] = useState<string>(darkMode ? SCOPE_1_FALLBACK.dark : SCOPE_1_FALLBACK.light);
  useEffect(() => {
    setScopeColor(resolveCssColor('--scope-1', darkMode ? SCOPE_1_FALLBACK.dark : SCOPE_1_FALLBACK.light));
  }, [darkMode]);
  const wireColor = scopeColor;
  const wireOpacity = darkMode ? 0.08 : 0.15;
  const gridOpacity = darkMode ? 0.04 : 0.08;
  const dotColor = scopeColor;

  useFrame(() => {
    if (groupRef.current) groupRef.current.rotation.y += 0.0015;
  });

  return (
    <group ref={groupRef} rotation={[0.15, 0, 0.05]}>
      {/* Primary wireframe */}
      <mesh>
        <sphereGeometry args={[R, 40, 40]} />
        <meshBasicMaterial color={wireColor} wireframe transparent opacity={wireOpacity} depthWrite={false} />
      </mesh>

      {/* Secondary fine grid */}
      <mesh>
        <sphereGeometry args={[R + 0.001, 20, 20]} />
        <meshBasicMaterial color={wireColor} wireframe transparent opacity={gridOpacity} depthWrite={false} />
      </mesh>

      {/* Connection arcs */}
      {ARCS.map(([a, b], i) => (
        <Arc key={i} from={cityPositions[a]!} to={cityPositions[b]!} index={i} darkMode={darkMode} />
      ))}

      {/* Data points */}
      {cityPositions.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshBasicMaterial color={dotColor} />
        </mesh>
      ))}

    </group>
  );
}

/* ── Canvas wrapper ─────────────────────────────────────────────── */
export default function ThreeGlobe() {
  // start as null so we render NOTHING until we've resolved the
  // reduced-motion preference post-mount. This prevents a flash of WebGL
  // content for users with prefers-reduced-motion: reduce.
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null);
  const [darkMode, setDarkMode] = useState(true);
  // pause the render loop when the tab is hidden. Switching
  // frameloop between 'always' and 'never' stops GPU work entirely when
  // offscreen (not just pauses rotation).
  const [frameloop, setFrameloop] = useState<'always' | 'never'>('always');

  useEffect(() => {
    // Reactive reduced-motion tracking — listen for changes so mid-session
    // system-preference updates (e.g. user enabling reduced motion) are honoured.
    const motionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionMql.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    motionMql.addEventListener('change', onMotionChange);

    const checkTheme = () => setDarkMode(document.documentElement.classList.contains('dark'));
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    const onVis = () => setFrameloop(document.hidden ? 'never' : 'always');
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      motionMql.removeEventListener('change', onMotionChange);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // Reduced-motion resolution hasn't happened yet — render a neutral
  // placeholder so we don't briefly show WebGL then swap it out.
  if (reducedMotion === null) {
    return <div className="h-full w-full" aria-hidden="true" />;
  }

  if (reducedMotion) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-48 w-48 rounded-full border border-primary/20 bg-primary/5" />
      </div>
    );
  }

  return (
    <div
      style={{ pointerEvents: 'none', width: '100%', height: '100%' }}
      aria-hidden="true"
    >
    <Canvas
      camera={{ position: [0, 0, 7.5], fov: 28 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      dpr={[1, 1.5]}
      frameloop={frameloop}
    >
      <ambientLight intensity={darkMode ? 0.12 : 0.3} />
      {/* Lights tint from the same --scope-1 fallback tokens as the arcs. */}
      <directionalLight position={[4, 2, 4]} intensity={darkMode ? 0.6 : 0.8} color={SCOPE_1_FALLBACK.dark} />
      <directionalLight position={[-3, -1, 3]} intensity={0.2} color={SCOPE_1_FALLBACK.light} />
      {darkMode && <Stars />}
      <Globe darkMode={darkMode} />
    </Canvas>
    </div>
  );
}
