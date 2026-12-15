"use client";

/* DEMO_CONTENT — fabricated marketing metrics (e.g. "2,400+ care teams").
   Replace the headline / sub-head figures with your own before launch. */

import Link from "next/link";
import { TrustBadges } from "@/components/marketing/trust-badges";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

export function HeroSection({ className }: { className?: string }) {
  return (
    <section
      className={cn("relative bg-background flex flex-col", className)}
      style={{ minHeight: 'calc(100svh - 4rem)' /* subtract header */ }}
      aria-labelledby="hero-heading"
    >
      {/* Glow — positioned relative to section, not content container */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(ellipse 60% 50% at 50% 30%, var(--glow-core) 0%, var(--glow-mid-stop) 45%, transparent 72%)",
            filter: "blur(24px)",
          }}
        />
      </div>

      {/* ── Content ── */}
      <div className="relative z-10 mx-auto w-full max-w-screen-xl px-4 sm:px-6 lg:px-6 flex flex-col flex-1 overflow-visible">

        {/* Text content — fixed size, doesn't grow */}
        <div className="mx-auto max-w-3xl text-center shrink-0 pt-[3vh]">
          {SITE_CONFIG.compliance.hipaaEnabled && (
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/8 px-4 py-1.5 text-sm font-medium text-primary mb-[1.5vh]">
              <span className="h-1.5 w-1.5 rounded-full bg-primary motion-safe:animate-pulse" aria-hidden="true" />
              HIPAA-compliant telehealth
            </div>
          )}

          <h1
            id="hero-heading"
            className="font-bold tracking-tight text-foreground"
            style={{ fontSize: 'clamp(2rem, 4vw + 1rem, 3.75rem)' }}
          >
            The clinical portal your patients trust
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg mt-[1.5vh]">
            {SITE_CONFIG.compliance.hipaaEnabled
              ? "HIPAA-compliant patient portal, scheduling, and telehealth, live in under 30 minutes. 2,400+ care teams already on it."
              : "Patient portal, scheduling, and telehealth, live in under 30 minutes. 2,400+ care teams already on it."}
          </p>

          <div className="mt-[1.5vh]">
            <TrustBadges className="justify-center" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 mt-[2vh]">
            <Link
              href="/register/"
              className="flex h-11 items-center rounded-[var(--radius)] bg-primary px-6 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
            >
              Start free trial
            </Link>
            <Link
              href="/contact/"
              className="flex h-11 items-center rounded-[var(--radius)] border border-border px-6 text-sm font-semibold text-foreground hover:bg-muted transition-colors focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
            >
              Request demo
            </Link>
          </div>

          <p className="text-xs text-muted-foreground mt-[1vh]">
            Trusted by <span className="font-semibold text-foreground">2,400+</span> care teams
          </p>
        </div>

        {/* Video — fills all remaining vertical space */}
        <div
          className="mx-auto w-full flex-1 min-h-0 mt-[2vh] pb-[2vh]"
          style={{ perspective: '1200px', maxWidth: 'min(90%, 1400px)' }}
        >
          <div
            className="relative rounded-xl overflow-hidden border border-border/50 h-full shadow-[0_0_0_1px_var(--glow-edge),_0_0_80px_0px_var(--glow-ring),_0_32px_80px_-16px_var(--scrim-black-60)]"
            style={{ transform: 'rotateX(2deg)' }}
          >
            {/* Window chrome */}
            <div className="flex items-center gap-1.5 px-4 py-2 border-b border-white/[0.06] bg-white/[0.03] shrink-0">
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="ml-3 text-[10px] text-white/20 font-mono">pulsecare.example/dashboard</span>
            </div>
            <video
              autoPlay
              loop
              muted
              playsInline
              poster="/clinic-overview.png"
              className="w-full h-full object-cover object-top"
              aria-label={`${SITE_CONFIG.name} clinic dashboard walkthrough`}
            >
              <source src="/PulseCare_Clinic.webm" type="video/webm" />
              <source src="/PulseCare_Clinic.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      </div>
    </section>
  );
}
