"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { useIsMobile } from "@/hooks/use-is-mobile";

import { employees } from "@/lib/mock-data";
import { useSplitReveal, useParallaxLayers } from "@/lib/gsap-toolkit";
import { OrbBg } from "@/components/ui/orb-bg";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { HeroOrgChart } from "./hero-org-chart";

const HeroScene = dynamic(
  () => import("@/components/three/hero-scene").then((m) => m.HeroScene),
  { ssr: false }
);

const PREVIEW_EMPLOYEES = employees.slice(0, 4);

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export function Hero() {
  // Mobile gate — the R3F HeroScene (WebGL `<Canvas>` + continuous `useFrame`
  // rAF loop) and the dark-mode WebGL AmbientGlow shader were rendered with no
  // viewport gate, so both instantiated WebGL contexts on phones, draining
  // battery. The CSS OrbBg / radial-gradient layers already cover mobile.
  // `useIsMobile()` (shared hook: 768px + coarse-pointer, with a Safari < 14
  // addListener fallback) is the sole mount authority — neither WebGL layer
  // mounts on touch / narrow viewports. SSR-safe (returns false on the server).
  const isMobile = useIsMobile();

  const headlineRef = useSplitReveal({
    type: "words",
    stagger: 0.08,
    duration: 0.6,
    fromY: 20,
    rotateX: 0,
  });

  const parallaxRef = useParallaxLayers({
    layers: [
      { selector: ".parallax-bg", speed: -0.15 },
      { selector: ".parallax-fg", speed: -0.05 },
    ],
  });

  return (
    <section
      ref={parallaxRef as React.RefObject<HTMLElement>}
      className="relative overflow-hidden"
      style={{ paddingTop: 'clamp(7rem, 10vh, 9rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}
      aria-labelledby="hero-heading"
    >
      {/* CSS orb fallback (light mode) */}
      <OrbBg className="absolute inset-0 -z-10 opacity-[0.12] dark:hidden" />
      {/* WebGL ambient glow (dark mode + desktop only) — JS-gated so the
          shader never mounts on mobile; `dark:block` keeps it dark-mode-only. */}
      {!isMobile && (
        <div className="absolute inset-0 -z-10 hidden dark:block" aria-hidden="true">
          <AmbientGlow
            color={[0.55, 0.18, 0.42]}
            centre={[0.5, 0.38]}
            radius={[0.7, 0.5]}
            intensity={0.18}
          />
        </div>
      )}

      {/* R3F ambient 3D scene — people network concept. JS-gated so the WebGL
          canvas and its rAF loop never mount on mobile / touch viewports. */}
      {!isMobile && (
        <div className="absolute inset-0 -z-[5] opacity-60" aria-hidden="true">
          <HeroScene />
        </div>
      )}

      {/* Soft background gradient — parallax layer */}
      <div
        aria-hidden="true"
        className="parallax-bg absolute inset-0 -z-10 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 60% at 50% -10%, var(--viz-indigo-tint-07) 0%, transparent 70%)",
        }}
      />

      <div className="parallax-fg mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-center text-center">
          <div>
            <Badge variant="rose" className="mb-6 text-xs py-1 px-3">
              <Zap className="h-3 w-3" aria-hidden="true" />
              14 day free trial, no card needed
            </Badge>
          </div>

          {/* Heading — useSplitReveal */}
          <h1
            ref={headlineRef as React.RefObject<HTMLHeadingElement>}
            id="hero-heading"
            className="text-(--text-primary) font-bold tracking-tight max-w-3xl"
            style={{ fontSize: "var(--step-5)" }}
          >
            Hiring, onboarding and reviews in one place.
          </h1>

          <p
            className="mt-5 max-w-xl text-(--text-secondary) leading-relaxed"
            style={{ fontSize: "var(--step-1)" }}
          >
            From offer letter to exit interview, Crewholt keeps every person, request and review in one workspace, so your HR team can put the spreadsheets away.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
            <Button variant="default" size="lg" asChild>
                <Link href="/register/">
                  Get started free
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            <Button variant="secondary" size="lg" asChild>
              {IS_DEMO ? (
                <Link href="/dashboard/">See the dashboard</Link>
              ) : (
                <Link href="/contact/">Book a demo</Link>
              )}
            </Button>
          </div>

          <div className="mt-6 flex items-center gap-2 text-sm text-(--text-tertiary)">
            <div className="flex -space-x-2">
              {PREVIEW_EMPLOYEES.map((e) => (
                <Avatar
                  key={e.id}
                  name={e.name}
                  color={e.avatarColor}
                  size="sm"
                  className="ring-2 ring-(--bg-base)"
                />
              ))}
            </div>
            <span>One record for every person on your team</span>
          </div>
        </div>

        <div className="mt-16 mx-auto max-w-3xl">
          <div className="panel ring-indigo overflow-hidden shadow-xl p-6 sm:p-8">
            {/* Panel top bar */}
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-(--border-default)">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--viz-gray)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--viz-amber-bright)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--viz-green-bright)]" />
              </div>
              <span className="text-xs text-(--text-tertiary)">
                Crewholt org chart
              </span>
              <div className="w-16" aria-hidden="true" />
            </div>

            <HeroOrgChart />
          </div>
        </div>
      </div>
    </section>
  );
}
