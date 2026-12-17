/* DEMO_CONTENT
 * How It Works section for Tendholt — Service Business CRM.
 * Replace steps and copy with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { BRAND, DURATION, STAGGER } from "@/lib/tokens";
import { AmbientGlow } from "@/components/ui/ambient-glow";

const STEPS = [
  {
    number: "01",
    title: "Set up your services",
    description:
      "Add your services, set prices and durations, and publish your booking page in under 10 minutes. No tech skills required.",
  },
  {
    number: "02",
    title: "Clients book themselves",
    description:
      "Share your booking link. Clients pick a time, receive an automatic confirmation, and get reminded before their appointment.",
  },
  {
    number: "03",
    title: "Get paid and grow",
    description:
      "Collect payment at checkout, send receipts automatically, and watch your review score climb as Tendholt handles the follow-up.",
  },
] as const;

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const connectorRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Section header slides up
      gsap.from(headerRef.current, {
        y: 32,
        duration: DURATION.slow,
        ease: "power3.out",
        scrollTrigger: { trigger: headerRef.current, start: "top 88%", once: true },
      });

      // Connector line draws left → right
      if (connectorRef.current) {
        gsap.from(connectorRef.current, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 1.2,
          ease: "power2.inOut",
          scrollTrigger: { trigger: connectorRef.current, start: "top 85%", once: true },
        });
      }

      if (!stepsRef.current) return;
      const steps = gsap.utils.toArray<HTMLElement>(stepsRef.current.children);

      // Steps stagger up
      gsap.from(steps, {
        y: 40,
        duration: DURATION.smooth,
        stagger: STAGGER.loose,
        ease: "power3.out",
        scrollTrigger: { trigger: stepsRef.current, start: "top 85%", once: true },
      });

      // Step number badges pop in with spring
      const badges = stepsRef.current.querySelectorAll(".step-badge");
      gsap.from(badges, {
        scale: 0.7,
        duration: DURATION.smooth,
        stagger: STAGGER.loose,
        ease: "back.out(1.7)",
        scrollTrigger: { trigger: stepsRef.current, start: "top 85%", once: true },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="page-section relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 9rem)", paddingBottom: "clamp(4rem, 8vh, 9rem)" }}
      aria-labelledby="hiw-heading"
    >
      {/* Subtle glow */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 hidden dark:block"
        aria-hidden="true"
      >
        <AmbientGlow color={BRAND.glow.glowColor} bg={BRAND.glow.glowBg} centre={[0.5, 0.5]} radius={[0.75, 0.55]} intensity={0.22} />
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div ref={headerRef} className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            How it works
          </p>
          <h2
            id="hiw-heading"
            className="mb-4 font-display text-4xl font-semibold tracking-tight text-(--text-primary) md:text-5xl"
          >
            Up and running in minutes
          </h2>
          <p className="text-lg text-(--text-secondary)">
            No complicated setup, no training sessions. Just three steps between you and a fully
            automated booking system.
          </p>
        </div>

        {/* Steps */}
        <ol ref={stepsRef} className="relative grid gap-8 md:grid-cols-3">
          {/* Connector line — desktop only */}
          <div
            ref={connectorRef}
            className="pointer-events-none absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-(--brand-accent)/25 to-transparent md:block"
            aria-hidden="true"
          />

          {STEPS.map((step, i) => (
            <li
              key={step.number}
              className="relative flex flex-col gap-4"
            >
              {/* Step number badge */}
              <div className="step-badge relative flex h-16 w-16 items-center justify-center rounded-2xl border border-(--brand-accent)/30 bg-(--brand-accent)/10 shadow-[0_0_24px_var(--brand-glow)]">
                <span className="font-display text-xl font-bold text-(--brand-accent-text)">
                  {step.number}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-semibold text-(--text-primary)">{step.title}</h3>
                <p className="text-sm leading-relaxed text-(--text-secondary)">{step.description}</p>
              </div>

              {/* Arrow between steps — desktop only */}
              {i < STEPS.length - 1 && (
                <ArrowRight
                  aria-hidden="true"
                  className="absolute -right-4 top-5 hidden h-5 w-5 text-(--brand-accent-text)/40 md:block"
                />
              )}
            </li>
          ))}
        </ol>

        {/* CTA */}
        <div className="mt-14 flex justify-center">
          <Link
            href="/register/"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-(--brand-accent) px-8 text-sm font-semibold text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
          >
            Start free, no card needed
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
