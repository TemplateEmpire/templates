"use client";

import dynamic from "next/dynamic";

/**
 * Client-only lazy wrapper around <AmbientOrb>.
 *
 * Why this exists: AmbientOrb pulls in @react-three/fiber + @react-three/drei
 * (~hundreds of KB of WebGL runtime + shader code). The About page renders the
 * orb as a single decorative element behind the mission statement — the rest
 * of the page is plain JSX/CSS and ships as a server component with zero JS.
 *
 * `next/dynamic({ ssr: false })` can only be invoked from a Client Component
 * in Next.js 15+. By isolating the dynamic() call here behind `"use client"`,
 * the parent `<AboutContent>` stays a server component and the R3F chunk is
 * code-split off the /about route's initial bundle — it only loads after
 * hydration, lazily, in the browser.
 */
const AmbientOrb = dynamic(
  () => import("@/components/ui/ambient-orb").then((m) => m.AmbientOrb),
  { ssr: false },
);

export function AmbientOrbLazy() {
  return <AmbientOrb />;
}
