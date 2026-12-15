"use client";

import React, { Suspense, useRef, useState, useEffect } from "react";
import Link from "next/link";
import { Shield, ArrowRight, Globe } from "lucide-react";
import { TextSheen } from "@/components/ui/text-sheen";
import { SITE_CONFIG } from "@/config/site";


const RadarBg = React.lazy(() =>
  import("@/components/ui/radar-bg").then((m) => ({ default: m.RadarBg })),
);

// ─── Scroll reveal hook ─────────────────────────────────────────────────────
function useScrollReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          queueMicrotask(() => setVisible(true));
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, visible };
}

export function CtaSection() {
  const { ref, visible } = useScrollReveal();

  return (
    <section className="relative overflow-hidden" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div className="absolute left-1/2 top-1/2 h-[400px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15" />
      </div>

      {/* Radar background */}
      <Suspense fallback={null}>
        <RadarBg className="absolute inset-0 mx-auto h-full w-full max-w-2xl opacity-[0.15]" />
      </Suspense>

      <div className="relative mx-auto max-w-3xl px-4 text-center">
        <div
          ref={ref}
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(20px)",
            transition: "opacity 0.5s ease, transform 0.5s ease",
          }}
        >
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10">
            <Shield className="h-7 w-7 text-primary" />
          </div>
          <h2 className="text-4xl font-bold tracking-tight leading-[1.15] md:text-5xl mb-4">
            <TextSheen text="Protect your organization" /><br />starting today
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            {`Join 2,000+ security teams using ${SITE_CONFIG.name} to detect threats faster, respond automatically, and stay audit-ready year-round.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/register/"
              className="group inline-flex items-center gap-2 rounded-lg bg-[var(--brand-accent)] px-8 py-3.5 text-sm font-semibold text-[var(--brand-accent-foreground)] transition-all hover:bg-[var(--brand-accent-hover)] hover:shadow-xl hover:shadow-[0_0_28px_var(--brand-glow)]"
            >
              Start Free Trial
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/about/"
              aria-label={`Learn more about ${SITE_CONFIG.name}`}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-8 py-3.5 text-sm font-medium text-foreground hover:bg-surface-2 transition-colors"
            >
              <Globe className="h-4 w-4 text-muted-foreground" />
              About {SITE_CONFIG.name}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
