"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NumberTicker } from "@/components/ui/number-ticker";
import { RidgeLines } from "@/components/ui/ridge-lines";
import { TextScramble } from "@/components/ui/text-scramble";
import { useSplitReveal } from "@/lib/gsap-toolkit";
import { SITE_CONFIG } from "@/config/site";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const AmbientGlow = dynamic(
  () => import("@/components/ui/ambient-glow").then((m) => ({ default: m.AmbientGlow })),
  { ssr: false },
);

/* DEMO_CONTENT
 * REG_BADGES below are sample placeholders. Hardcoded CSRD / GHG
 * Protocol / ISO 14064 / SBTi compliance badges as primary chip pills
 * under the H1 read as "we are certified / aligned with these frameworks"
 * claims — Green Claims Code §4 breach if shipped without third-party
 * verification. Only display framework badges your platform genuinely
 * supports. */
const REG_BADGES = [
  "Scope 1\u20133 tracking",
  "CSRD reporting",
  "GHG Protocol methodology",
  "Supply chain mapping",
] as const;
// CUSTOMISE: Replace these demo stats with your own metrics before launch.
const STATS = [
  { value: 240, suffix: "K+", decimals: 0, label: "data points" },
  { value: 48,  suffix: "",  decimals: 0, label: "sites in one view" },
  { value: 14,  suffix: " days", decimals: 0, label: "to first report" },
] as const;
// CUSTOMISE: Replace with real customer names before launch
const TRUSTED = ["Boreal", "Helio Labs", "Gravity", "Kestrel Analytics", "Beacon HQ", "Pivot Labs"] as const;

/**
 * Desktop hero with full motion choreography. Statically importable so the
 * parent can conditionally render without a dynamic-import tree swap (which
 * causes CLS at hydration). GSAP is lazy-loaded inside the effect below so
 * its ~80 KB bundle never enters the mobile-users' shared chunk — the effect
 * early-returns on mobile before the dynamic import fires.
 */
export function HeroSectionDesktop() {
  const headlineRef = useSplitReveal({
    type: "words",
    stagger: 0.1,
    duration: 0.8,
    ease: "power2.out",
    scrollTrigger: false,
  });

  const videoRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  // (WCAG 2.2.2 Pause, Stop, Hide): expose a play/pause toggle on the
  // auto-looping hero video so users can stop motion on demand.
  const videoElRef = useRef<HTMLVideoElement>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const toggleVideo = () => {
    const v = videoElRef.current;
    if (!v) return;
    if (v.paused) { void v.play(); setVideoPlaying(true); }
    else { v.pause(); setVideoPlaying(false); }
  };

  useEffect(() => {
    if (!videoRef.current || !sectionRef.current || !textRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(max-width: 639px)").matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void (async () => {
      const { gsap } = await import("@/lib/gsap");
      if (cancelled || !sectionRef.current) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 640px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "+=120%",
            pin: true,
            pinSpacing: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });

        tl.to(
          textRef.current,
          { opacity: 0, y: -40, duration: 0.6, ease: "power2.in" },
          0,
        );
        tl.fromTo(
          videoRef.current,
          { scale: 0.72, borderRadius: "1.5rem", y: 0 },
          { scale: 1.15, borderRadius: "0rem", y: "-28vh", duration: 1, ease: "power1.inOut" },
          0,
        );
        tl.to(videoRef.current, { scale: 1.15, duration: 0.3 });
      });

      cleanup = () => mm.revert();
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-background dark:bg-[var(--bg-deep)] lg:min-h-screen flex flex-col pt-20 sm:pt-24 lg:pt-28 pb-6 sm:pb-8 lg:pb-12">
      <RidgeLines className="absolute inset-0 text-primary" />

      <div className="absolute inset-0 -z-10 overflow-hidden hidden dark:block" aria-hidden="true">
        <AmbientGlow
          color={[0.08, 0.54, 0.50]}
          centre={[0.45, 0.3]}
          radius={[0.7, 0.8]}
          intensity={0.18}
        />
      </div>
      <div className="absolute inset-0 -z-10 overflow-hidden dark:hidden" aria-hidden="true">
        <div className="absolute top-0 left-1/4 h-[600px] w-[600px] rounded-full bg-primary/[0.06] blur-[120px]" />
      </div>

      <div className="relative mx-auto flex-1 flex flex-col justify-center w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div ref={textRef} className="text-center max-w-4xl mx-auto">
          <div className="animate-fade-up flex flex-wrap justify-center gap-2 mb-4 sm:mb-6">
            {REG_BADGES.map((b, i) => (
              <span
                key={b}
                className="animate-scale-in rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-sm"
                style={{ animationDelay: `${100 + i * 80}ms` }}
              >
                {b}
              </span>
            ))}
          </div>

          <h1
            ref={headlineRef as React.RefObject<HTMLHeadingElement>}
            className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl xl:text-6xl leading-[1.08]"
          >
            Carbon accounting{" "}
            <span className="font-display italic text-primary">your board</span>{" "}
            will trust
          </h1>

          <p
            className="animate-fade-up mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto"
            style={{ animationDelay: '300ms' }}
          >
            Ship audit-ready climate dashboards in days, not months. Scope 1–3 tracking, CSRD reports, and supply chain mapping.
          </p>

          <div
            className="animate-fade-up mt-6 flex flex-wrap justify-center gap-3"
            style={{ animationDelay: '400ms' }}
          >
            {IS_DEMO ? (
              <Button size="lg" asChild>
                <Link href="/dashboard/" prefetch={false} className="group inline-flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  View Live Demo
                </Link>
              </Button>
            ) : (
              <Button size="lg" asChild>
                <Link href="/contact/" prefetch={false} className="group inline-flex items-center gap-2">
                  Book a demo
                </Link>
              </Button>
            )}
            <Button size="lg" variant="secondary" asChild>
              <Link href="/pricing/" prefetch={false} className="group inline-flex items-center gap-2">
                Get started free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>

          <div
            className="animate-fade-up mt-6 sm:mt-8 grid grid-cols-3 gap-4 sm:gap-8 max-w-lg mx-auto"
            style={{ animationDelay: '500ms' }}
          >
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-foreground">
                  <NumberTicker value={s.value} suffix={s.suffix} decimals={s.decimals} />
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  <TextScramble charset="numbers" speed={40}>{s.label}</TextScramble>
                </p>
              </div>
            ))}
          </div>
        </div>

        <div
          ref={videoRef}
          className="animate-fade-up relative z-10 mt-6 sm:mt-8 lg:mt-6 max-w-5xl mx-auto hidden sm:block origin-top will-change-transform rounded-2xl"
          style={{ animationDelay: '500ms' }}
        >
          <div className="relative">
            <div className="absolute -inset-12 -z-10 hidden dark:block" aria-hidden="true">
              <AmbientGlow
                color={[0.08, 0.54, 0.50]}
                centre={[0.5, 0.5]}
                radius={[0.5, 0.6]}
                intensity={0.10}
                transparent
              />
            </div>
            <div className="absolute -inset-6 -z-10 rounded-3xl bg-primary/[0.06] blur-3xl dark:hidden" aria-hidden="true" />

            <div
              className="relative rounded-xl border border-primary/15 ring-1 ring-foreground/5 overflow-hidden bg-surface-1"
              style={{ perspective: "1200px", transformStyle: "preserve-3d" }}
            >
              <div className="flex items-center gap-2 border-b border-border/50 bg-surface-2/50 px-4 py-2.5">
                <div className="flex gap-1.5" aria-hidden="true">
                  <div className="h-2.5 w-2.5 rounded-full bg-destructive/60" />
                  <div className="h-2.5 w-2.5 rounded-full bg-warning/60" />
                  <div className="h-2.5 w-2.5 rounded-full bg-primary/60" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="rounded-md bg-surface-3/50 border border-border/30 px-3 py-0.5 text-[10px] font-mono text-muted-foreground">
                    app.{SITE_CONFIG.domain}/dashboard
                  </div>
                </div>
              </div>

              <div className="relative">
                <video
                  ref={videoElRef}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  poster="/images/dashboard-preview.svg"
                  aria-label="Silent preview of the emissions dashboard showing Scope 1, 2, and 3 data"
                  className="w-full h-auto max-h-[42vh] sm:max-h-[46vh] lg:max-h-[48vh] xl:max-h-[54vh] object-cover object-top"
                >
                  {/* CUSTOMISE: Replace with your dashboard recording in public/assets/.
                      Ship MP4 only — the previous WebM (VP8) was twice the size of
                      the MP4 fallback so was strictly worse. If you want to add a
                      modern format back, re-encode with VP9 or AV1 and ensure it
                      beats the MP4 on size before re-adding the <source> tag. */}
                  <source src="/assets/dashboard-preview.mp4" type="video/mp4" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/dashboard-preview.svg"
                    alt="Emissions dashboard showing Scope 1, 2, and 3 data visualisation"
                    width={1200}
                    height={675}
                    className="w-full h-auto"
                  />
                </video>
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
                <button
                  type="button"
                  onClick={toggleVideo}
                  aria-label={videoPlaying ? "Pause dashboard preview video" : "Play dashboard preview video"}
                  aria-pressed={!videoPlaying}
                  className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/80 text-foreground shadow-sm backdrop-blur-sm hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                >
                  {videoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          className="animate-fade-up mt-6 sm:mt-8 lg:mt-10"
          style={{ animationDelay: '700ms' }}
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4 text-center">
            Trusted by sustainability teams at
          </p>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3" aria-hidden="true">
            {TRUSTED.map((c) => (
              <span key={c} className="text-sm font-bold tracking-widest text-muted-foreground uppercase">{c}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
