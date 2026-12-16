"use client";

import { useRef, useEffect, useState } from "react";
import { useMotionSafe } from "@/lib/motion";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const STEPS = [
  {
    n: 1,
    title: "Connect your bank",
    subtitle:
      "Securely link your business accounts via open banking in under two minutes. No credentials are ever shared.",
  },
  {
    n: 2,
    title: "Issue virtual cards",
    subtitle:
      "Create cards for any team, vendor, or project with custom spend limits and expiry in seconds.",
  },
  {
    n: 3,
    title: "Close books in minutes",
    subtitle:
      "Automated reconciliation syncs every transaction to your ERP. Month-end close in a single click.",
  },
];

export function HowItWorksSection() {
  const safe = useMotionSafe();
  const reduced = !safe;
  const containerRef = useRef<HTMLElement>(null);
  const [hasPlayed, setHasPlayed] = useState(false);

  useEffect(() => {
    if (reduced || hasPlayed || !containerRef.current) return;
    const container = containerRef.current;

    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setHasPlayed(true);

        void (async () => {
          const { gsap } = await import("@/lib/gsap");
          if (cancelled || !container.isConnected) return;

          const stepEls = container.querySelectorAll<HTMLElement>(".sa-step-circle");
          const lineEl = container.querySelector<HTMLElement>(".sa-connector-line");
          const dotEl = container.querySelector<HTMLElement>(".sa-connector-dot");

          const tl = gsap.timeline();

          if (lineEl) {
            gsap.set(lineEl, { scaleX: 0 });
            tl.to(lineEl, { scaleX: 1, duration: 2, ease: "power2.inOut" });
          }

          if (dotEl && lineEl) {
            const lineWidth = lineEl.offsetWidth;
            gsap.set(dotEl, { x: 0, opacity: 0 });
            tl.to(dotEl, { x: lineWidth, opacity: 1, duration: 2, ease: "power2.inOut" }, "<");
            tl.to(dotEl, { opacity: 0, duration: 0.4, ease: "power2.in" });
          }

          stepEls.forEach((el, i) => {
            gsap.set(el, { scale: 0.6, opacity: 0.3 });
            tl.to(el, { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.4)" }, 0.3 + i * 0.6);
          });
        })();
      },
      { threshold: 0.3 },
    );

    observer.observe(container);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [reduced, hasPlayed]);

  return (
    <section
      ref={containerRef as React.RefObject<HTMLElement>}
      className="cv-auto bg-card/40"
      style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="mx-auto max-w-2xl text-center">
          <h2 className="font-sans text-3xl font-bold tracking-tight lg:text-4xl">
            Up and running in minutes
          </h2>
          <p className="mt-4 text-muted-foreground">
            No lengthy onboarding. No engineering required. Just three steps to full spend control.
          </p>
        </RevealOnScroll>
        <div className="relative grid grid-cols-3 gap-6" style={{ marginTop: 'clamp(2.5rem, 5vh, 5rem)' }}>
          {/* Gradient connector line */}
          <div
            className="sa-connector-line absolute left-[calc(100%/6)] right-[calc(100%/6)] top-6 h-px origin-left"
            style={{
              backgroundImage: "linear-gradient(to right, var(--primary), var(--p-accent-400), var(--primary))",
              opacity: 0.5,
              transformOrigin: "left center",
            }}
          />
          {/* Travelling dot */}
          <div
            className="sa-connector-dot absolute left-[calc(100%/6)] top-[calc(1.5rem-3px)] z-20 h-1.5 w-1.5 rounded-full bg-primary opacity-0"
            style={{ boxShadow: "0 0 8px 2px var(--primary)" }}
          />
          {STEPS.map(({ n, title, subtitle }, i) => (
            <RevealOnScroll
              key={n}
              variant="fade-up"
              delayMs={i * 150}
              className="flex flex-col items-center px-2 text-center sm:px-4"
            >
              <div className="sa-step-circle relative z-10 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary bg-background text-sm font-bold text-primary">
                {n}
              </div>
              <h3 className="mt-4 text-sm font-semibold text-foreground sm:text-base">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {subtitle}
              </p>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
