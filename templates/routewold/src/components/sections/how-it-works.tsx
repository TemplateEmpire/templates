"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { useMotionSafe } from "@/lib/motion";

/*
 * How It Works — Marketing home §05
 *
 * The outer section pins while accent connectors draw between step cards;
 * ScrollTrigger is gated behind prefers-reduced-motion via useMotionSafe.
 *
 * Each step is a self-contained card so reduced-motion readers still get the
 * full content without animation.
 */

interface Step {
  num: string;
  title: string;
  body: string;
}

const STEPS: Step[] = [
  {
    num: "STEP 01",
    title: "Connect your fleet",
    body:
      "One-click imports for Geotab, Samsara, Motive, and generic ELD streams. Bring your own hardware; we don't sell boxes.",
  },
  {
    num: "STEP 02",
    title: "Rebuild your ops",
    body:
      "We port your routing rules, geofences, and exception logic into a shared workspace. No consulting fee. No Gantt chart.",
  },
  {
    num: "STEP 03",
    title: "Go live",
    body:
      "Dispatchers get the new console. Drivers get the app. Weekly exec report in your inbox Monday 8am.",
  },
];

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const safe = useMotionSafe();

  useGSAP(
    () => {
      if (!safe) return;
      // Accent connectors draw in sequence on first scroll-into-view.
      gsap.fromTo(
        ".how-connector",
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 0.6,
          stagger: 0.18,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            once: true,
          },
        },
      );
    },
    { scope: sectionRef, dependencies: [safe] },
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="how-heading"
      className="px-4 py-24 sm:px-6 lg:px-8 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
            How it works
          </p>
          <h2
            id="how-heading"
            className="font-bold leading-[1.05] tracking-[-0.025em] text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-3xl)", fontFamily: "var(--font-display)" }}
          >
            From spreadsheet to{" "}
            <em className="not-italic text-[var(--accent-text)]">signal</em> in 48 hours.
          </h2>
        </div>

        <ol className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li
              key={step.num}
              className="relative flex flex-col rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 md:min-h-[280px]"
            >
              {/* Accent connector — decorative, not shown on last step */}
              {i < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="how-connector absolute right-[-14px] top-10 hidden h-px w-7 bg-[var(--accent)] md:block"
                />
              )}
              <p className="mb-5 font-mono text-xs uppercase tracking-[0.08em] text-[var(--accent-text)]">
                {step.num}
              </p>
              <h3
                className="mb-2.5 font-semibold tracking-[-0.01em] text-[var(--text-primary)]"
                style={{ fontSize: "var(--fs-lg)", fontFamily: "var(--font-display)" }}
              >
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
