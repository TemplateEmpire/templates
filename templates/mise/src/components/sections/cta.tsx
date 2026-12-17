/* DEMO_CONTENT
 * CTA section — editorial monogram frame, the way a printed menu page
 * closes with a stamped seal and a kerned italic line. Replace copy
 * before publishing.
 */
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MotionDiv } from "@/lib/motion";
import { useMotionSafe } from "@/lib/motion";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { BorderGlow } from "@/components/ui/border-glow";
import { SITE_CONFIG } from "@/lib/site-config";

export function Cta() {
  const isMotionSafe = useMotionSafe();

  return (
    <section
      className="relative px-6"
      style={{ paddingTop: "clamp(5rem, 9vh, 9rem)", paddingBottom: "clamp(5rem, 9vh, 9rem)" }}
      aria-labelledby="cta-heading"
    >
      <div className="mx-auto max-w-4xl">
        <MotionDiv
          initial={isMotionSafe ? { opacity: 0, y: 32 } : undefined}
          whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <BorderGlow borderRadius="1.5rem" duration={4}>
            <div className="relative overflow-hidden rounded-3xl border border-(--brand-accent)/20 bg-(--bg-surface) px-8 py-16 text-center shadow-premium-3 sm:py-20">
              {/* Inner glow */}
              <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
                <div className="hidden dark:block h-full w-full">
                  <AmbientGlow centre={[0.5, 0.5]} radius={[0.6, 0.5]} intensity={0.22} />
                </div>
                <div className="dark:hidden absolute inset-0 rounded-3xl bg-(--brand-accent)/5" />
              </div>

              {/* Decorative top ornament */}
              <CtaOrnament className="mx-auto mb-7" />

              {/* Wax-seal monogram — the kit's signature mark */}
              <div
                className="mx-auto mb-7 inline-block"
                style={{ filter: "drop-shadow(0 8px 18px var(--shadow-ink-55))" }}
                aria-hidden="true"
              >
                <CtaWaxSeal />
              </div>

              {/* Eyebrow */}
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-(--brand-accent-text)">
                A standing reservation
              </p>

              <h2
                id="cta-heading"
                className="mb-5 font-display tracking-tight text-(--text-primary)"
                style={{ fontSize: "clamp(2rem, 3.5vw + 0.5rem, 3.4rem)", fontWeight: 400, lineHeight: "1.05" }}
              >
                Every cover. Every shift.{" "}
                <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
                  One workspace.
                </span>
              </h2>

              <p
                className="mx-auto mb-10 font-display italic text-(--text-secondary) leading-relaxed"
                style={{ maxWidth: "46ch", fontSize: "clamp(1rem, 1vw + 0.5rem, 1.2rem)" }}
              >
                {/* [DEMO_CONTENT: "8,000+ venues" is illustrative — replace with verified figure or remove] */}
                Join 8,000+ venues using {SITE_CONFIG.name} to take reservations, run service,
                track inventory, and turn every cover into a return guest.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <Button size="lg" asChild>
                  <Link href="/register/">
                    Start your free trial
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button size="lg" variant="ghost" asChild>
                  <Link href="/contact/">Talk to sales</Link>
                </Button>
              </div>

              <p className="mt-7 text-[11px] uppercase tracking-[0.18em] text-(--text-tertiary)">
                {/* [CUSTOMISE: update trial length, credit-card policy, and cancellation terms] */}
                14-day trial · No card · Cancel anytime
              </p>

              {/* Decorative bottom ornament */}
              <CtaOrnament className="mx-auto mt-7" />
            </div>
          </BorderGlow>
        </MotionDiv>
      </div>
    </section>
  );
}

/* Editorial top/bottom ornament — three-segment flourish that frames the
 * CTA the way a menu's spine ornaments frame a closing course. */
function CtaOrnament({ className = "" }: { className?: string }) {
  return (
    <svg
      width="220"
      height="14"
      viewBox="0 0 220 14"
      className={className}
      aria-hidden="true"
      style={{ color: "var(--brand-accent-text)", opacity: 0.55 }}
    >
      <line x1="0" y1="7" x2="84" y2="7" stroke="currentColor" strokeWidth="1" />
      <circle cx="92" cy="7" r="1.5" fill="currentColor" />
      <circle cx="110" cy="7" r="3.5" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="110" cy="7" r="1" fill="currentColor" />
      <circle cx="128" cy="7" r="1.5" fill="currentColor" />
      <line x1="136" y1="7" x2="220" y2="7" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/* CTA wax seal — larger than the pricing seal, sits as the centerpiece.
 * Same visual grammar (warm berry disc, embossed inner ring, dashed
 * concentric ring, italic Lora monogram) but at 88px so it reads as a
 * focal element, not a corner stamp. */
function CtaWaxSeal() {
  return (
    <svg width="92" height="92" viewBox="0 0 92 92" role="presentation">
      <circle cx="46" cy="46" r="42" fill="var(--brand-accent)" />
      <circle cx="46" cy="46" r="40" fill="none" stroke="var(--scrim-ink-30)" strokeWidth="1" />
      <circle
        cx="46" cy="46" r="34"
        fill="none"
        stroke="var(--bg-deep)"
        strokeWidth="0.55"
        strokeDasharray="1.6 2.8"
        opacity="0.6"
      />
      <text
        x="46" y="60"
        fontSize="36"
        fontFamily="var(--font-lora), Georgia, serif"
        fontWeight="500"
        fontStyle="italic"
        fill="var(--bg-deep)"
        textAnchor="middle"
        opacity="0.92"
      >
        M
      </text>
      <circle cx="46" cy="14" r="1" fill="var(--bg-deep)" opacity="0.55" />
      <circle cx="46" cy="78" r="1" fill="var(--bg-deep)" opacity="0.55" />
      <circle cx="14" cy="46" r="1" fill="var(--bg-deep)" opacity="0.55" />
      <circle cx="78" cy="46" r="1" fill="var(--bg-deep)" opacity="0.55" />
    </svg>
  );
}
