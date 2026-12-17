"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSplitReveal } from "@/lib/gsap-toolkit";
import { useBrandColors } from "@/lib/use-brand-colors";
import { useTheme } from "@/components/providers";
import { HeroLaunchCard } from "@/components/sections/hero-launch-card";

/* Hero background: a WebGL orb, loaded on the client only. Its colours come
   from useBrandColors() at runtime, so it follows globals.css. */
const EmberOrb = dynamic(() => import("@/components/ember-orb"), { ssr: false });

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/* Desktop-viewport store for the `min-width: 48rem` breakpoint, consumed via
   useSyncExternalStore. This avoids a useState + synchronous-setState-in-effect
   (lint rule react-hooks/set-state-in-effect) entirely: getServerSnapshot pins
   the SSR + first-paint value to `false` so hydration never mismatches, then the
   client subscribes to matchMedia `change`. The query is matched in REM (48rem),
   the SAME unit Tailwind's `md:` utilities use — a px-768 query would diverge
   from the rem-based breakpoint when the root font-size is enlarged (e.g. a 20px
   root pushes md to ≈960px) and could let the WebGL orb mount while only the
   mobile glow should show. Safari < 14 only exposes addListener/removeListener,
   so feature-detect addEventListener. */
const DESKTOP_MQ = "(min-width: 48rem)";

function subscribeDesktop(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia(DESKTOP_MQ);
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", callback);
    return () => mq.removeEventListener("change", callback);
  }
  const legacy = mq as MediaQueryList & {
    addListener?: (listener: () => void) => void;
    removeListener?: (listener: () => void) => void;
  };
  legacy.addListener?.(callback);
  return () => legacy.removeListener?.(callback);
}

function getDesktopSnapshot(): boolean {
  return window.matchMedia(DESKTOP_MQ).matches;
}

function getDesktopServerSnapshot(): boolean {
  return false;
}

const SPRING = { type: "spring" as const, stiffness: 280, damping: 25 };

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: SPRING },
};

export function HeroSection() {
  const headlineRef = useSplitReveal({
    type: "words",
    stagger: 0.1,
    duration: 0.85,
    fromY: 32,
    rotateX: 0,
    scrollTrigger: false,
  });

  // No scroll parallax anywhere in the hero. Parallaxing the orb (-0.5) made it
  // drift upward faster than the page, so the coral atmosphere pulled away from
  // the fixed lower-hero / trust-bar glows and opened an under-lit band that
  // GREW as you scrolled (a live transform, invisible in DevTools). The orb is
  // now static within the hero and scrolls with the page — no scroll-driven
  // band. (Content/card parallax was removed earlier for the same reason.)

  // Resolve the live brand coral from the CSS tokens so the WebGL orb tracks
  // a globals.css re-hue automatically (no manual hex sync). See use-brand-colors.
  const brand = useBrandColors();

  // Fade the orb in only when its WebGL context is ready (onReady),
  // not on mount — the chunk loads async, so a mount-time fade misses the canvas.
  const [orbReady, setOrbReady] = useState(false);

  // The orb runs an animation loop, so it must not mount where it cannot be
  // seen. `canMountOrb` is the only gate, keyed to the same 48rem breakpoint as
  // Tailwind's `md`.
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );

  // Only an explicit `false` from useReducedMotion() grants animate-permission
  // (null = unresolved → treat as static). Mount the orb only on desktop AND
  // when motion is allowed. SSR + first paint resolve to false (server snapshot +
  // null preference) so there is no hydration mismatch — the SSR-safe base glow
  // covers the gap until the orb is permitted to mount.
  const canMountOrb = isDesktop && prefersReducedMotion === false;

  // The orb is drawn with a transparent background, so it works on both themes.
  // Only the CSS glow behind it needs a different strength in light mode.
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";
  const orbOpacity = orbReady ? 1 : 0;
  const baseGlowOpacity = isLight ? 0.3 : 0.42;

  return (
    <section
      /* Hero follows the page theme. Top padding is HEIGHT-aware: a vh-based
         clamp (min 4rem to clear the 64px nav, max 8rem) so on short viewports
         — e.g. 1280×800 — the hero shrinks and the launch card stays in view,
         while tall viewports keep the generous spacing. pb stays tight so the
         trust bar follows the card with no empty band. */
      style={{ paddingTop: "clamp(4rem, 9vh, 8rem)" }}
      className="relative overflow-hidden pb-3 lg:pb-4 bg-(--bg)"
    >
      {/* Hero background: the WebGL orb on desktop, a static radial glow on
          mobile and for reduced motion. Both read the brand tokens, so
          changing the OKLCH primitives in globals.css recolours them. */}
      <div
        className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none"
        aria-hidden="true"
      >
        {/* Base coral glow — ALWAYS rendered (SSR-safe), so the hero never
            flashes black before the client-only the orb mounts. It is also
            the sole background on mobile + reduced-motion. Tracks the brand
            coral via color-mix on var(--primary) (re-hues with globals.css).
            Opacity kept modest so it sits quietly under the orb on desktop. */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 50%, color-mix(in oklch, var(--primary) 65%, white) 0%, var(--primary) 20%, transparent 52%)",
            filter: "blur(40px)",
            opacity: baseGlowOpacity,
          }}
        />
        {/* Desktop, motion allowed: mounted only when `canMountOrb` is true, and
            faded in once its first frame has been drawn. */}
        {canMountOrb && (
        <div
          className="h-full w-full"
          style={{ opacity: orbOpacity, transition: "opacity 1.1s ease-out" }}
        >
          <EmberOrb core={brand.core} glow={brand.glow} onReady={() => setOrbReady(true)} />
        </div>
        )}
      </div>

      {/* Contrast scrim — sits between the orb (z-0) and content (z-10).
          Theme-aware: scrims toward --bg, so it darkens behind the text
          in dark mode and lightens it in light mode. The ellipse is
          concentrated on the upper-centre text column and fades to
          transparent before the hero edges, so the orb stays vibrant at
          the perimeter while the headline / subhead / CTAs gain contrast. */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 78% 60% at 50% 40%, color-mix(in oklch, var(--bg) 60%, transparent), transparent 72%)",
        }}
      />

      {/* Lower-hero landing fade — a plain vertical wash to the section's --bg
          (= the page colour, since the hero follows the theme) at the very
          bottom, so the orb's atmosphere dissolves into exactly the trust-bar
          colour at the seam with no radial/mask edges (those read as "cut-off
          horizontal lines"). z-[2] sits above the orb/scrim, below the content. */}
      <div
        className="absolute inset-x-0 bottom-0 z-[2] h-40 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: "linear-gradient(to top, var(--bg) 0%, transparent 100%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="text-center mb-5 lg:mb-7"
        >
          {/* (Hero status pill removed — the navbar already carries the
              "All systems operational" chip; a second one here duplicated it
              and cost vertical space the launch card needs on short viewports.) */}

          {/* SplitText reveal — to prevent the FOUC where SSR paints
              the H1 at full opacity then SplitText snapshots opacity:0
              post-hydration, the H1 starts at opacity:0 and the
              useSplitReveal hook reveals + animates the chars in.
              The CSS rule `.split-reveal-target { opacity: 0 }` is in
              globals.css and gated on `prefers-reduced-motion: no-
              preference` so reduced-motion users see the H1 normally. */}
          <h1
            ref={headlineRef as React.RefObject<HTMLHeadingElement>}
            /* Fluid size so the headline compresses smoothly through the
               tablet / small-laptop range (≈40px @ 800, ≈46px @ 900) instead of
               sitting at a fixed 48px from 640–1023px, while still reaching the
               full display size on wide desktops (capped 4.5rem). */
            style={{ fontSize: "clamp(2rem, 5.8vw - 0.4rem, 4.5rem)" }}
            className="split-reveal-target font-display font-extrabold text-(--fg) tracking-tight leading-[1.02] mb-4 lg:mb-5 drop-shadow-sm max-w-4xl mx-auto text-balance [word-spacing:0.05em]"
          >
            Email, automation and attribution. One console.
          </h1>

          <motion.p
            variants={item}
            className="text-lg sm:text-xl lg:text-2xl text-(--muted-fg) max-w-3xl mx-auto leading-relaxed font-light text-pretty"
          >
            Build audiences, A/B every send and prove the revenue, from one marketing console your whole team can ship in.
          </motion.p>

          <motion.div
            variants={item}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6 lg:mt-8"
          >
            <Button size="lg" className="rounded-full px-8 h-12 shadow-[0_0_24px_var(--glow-halo)] transition-all hover:scale-105 hover:shadow-[0_0_32px_var(--glow-halo-intense)]" asChild>
                <Link href="/register/">Start free</Link>
            </Button>
            <Button variant="outline" size="lg" className="rounded-full px-8 h-12 glass transition-all hover:bg-black/5 dark:hover:bg-white/5" asChild>
              <Link href={IS_DEMO ? "/dashboard/" : "/contact/"} className="flex items-center gap-2">
                See live workspace
                <ArrowRight size={18} />
              </Link>
            </Button>
          </motion.div>

          {/* Proof-pill rail — four illustrative trust chips. The first two
              keep the prior footnote's claims; the latter two are capability /
              target framing (never a certification or contractual SLA). */}
          <motion.ul
            variants={item}
            className="mt-5 lg:mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2"
          >
            {[
              "Free up to 1,000 contacts",
              "No credit card required",
              "Deliverability checks built in",
              "99.9% target uptime",
            ].map((pill) => (
              <li
                key={pill}
                className="inline-flex items-center gap-1.5 rounded-full border border-(--border) bg-(--card)/50 px-3 py-1.5 text-xs font-medium text-(--muted-fg) backdrop-blur-sm"
              >
                <Check size={13} className="text-(--primary)" aria-hidden="true" />
                {pill}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <div className="pt-1">
          <HeroLaunchCard />
        </div>
      </div>
    </section>
  );
}
