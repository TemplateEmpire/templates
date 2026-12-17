"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { Marquee } from "@/components/ui/marquee";

const LOGOS = [
  "Northbeam",
  "Helio Labs",
  "Gravity",
  "Junipr",
  "Beacon HQ",
  "Anvil",
  "Pleat & Paper",
  "Kestrel Analytics",
  "Folio Press",
  "Thistle & Loom",
  "Pivot Labs",
  "Cresta House",
];

const TESTIMONIALS = [
  {
    quote:
      "Crewholt cut our onboarding time in half and gave our managers real visibility into their teams for the first time. It's the only HR tool we've kept after our last platform audit.",
    name: "Sarah Whitmore",
    role: "Chief People Officer",
    company: "Northbeam",
    initials: "SW",
    color: "var(--viz-indigo-tint-15)",
  },
  {
    quote:
      "We moved from three separate HR tools to Crewholt in under a week. The recruitment kanban alone has saved our talent team 10 hours per week.",
    name: "Priya Nair",
    role: "Head of Talent",
    company: "Beacon HQ",
    initials: "PN",
    color: "var(--viz-green-tint-15)",
  },
  {
    quote:
      "We rolled out Crewholt across 240 people in three weeks. Performance cycles that used to span six weeks now close in eleven days, and managers actually finish them.",
    name: "Marcus Reid",
    role: "CHRO",
    company: "Gravity",
    initials: "MR",
    color: "var(--viz-coral-tint-15b)",
  },
];

export function SocialProof() {
  const [active, setActive] = useState(0);
  const prefersReduced = useReducedMotion();

  const next = useCallback(
    () => setActive((i) => (i + 1) % TESTIMONIALS.length),
    []
  );
  const prev = useCallback(
    () =>
      setActive((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length),
    []
  );

  const t = TESTIMONIALS[active];

  return (
    <section
      className="bg-(--bg-elevated) border-y border-(--border-default)"
      style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}
      aria-labelledby="social-proof-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Logo Marquee */}
        <div className="text-center mb-12">
          <h2
            id="social-proof-heading"
            className="text-xs font-semibold uppercase tracking-widest text-(--text-tertiary) mb-8"
          >
            Sample customer names
          </h2>
          {/* Alternating treatments per brand — display-font / mono /
              serif-style / tracked-caps — so the strip reads as a curated
              wordmark wall instead of plain text. Developers swap each entry
              for a real SVG wordmark while keeping the per-slot styling. */}
          <Marquee duration={35} pauseOnHover>
            {LOGOS.map((name, i) => {
              const styles = [
                "font-display text-base font-semibold text-(--text-tertiary)",
                "font-mono text-xs uppercase tracking-[0.18em] text-(--text-tertiary)",
                "text-base font-medium italic text-(--text-tertiary)",
                "text-sm font-bold uppercase tracking-[0.24em] text-(--text-tertiary)",
              ];
              return (
                <span
                  key={name}
                  className={`${styles[i % styles.length]} whitespace-nowrap`}
                >
                  {name}
                </span>
              );
            })}
          </Marquee>
        </div>

        {/* Testimonial carousel */}
        <div className="mx-auto max-w-2xl">
          <p className="mb-4 text-center text-sm text-(--text-secondary)">
            Sample testimonials. These people and companies are invented.
          </p>
          <div className="panel p-8 text-center relative min-h-[220px]">
            <Quote
              className="h-7 w-7 text-(--brand-rose) mx-auto mb-5 opacity-60"
              aria-hidden="true"
            />
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={active}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <p
                  className="text-(--text-primary) leading-relaxed font-medium"
                  style={{ fontSize: "var(--step-1)" }}
                >
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="mt-6 flex items-center justify-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-(--text-primary) shrink-0"
                    style={{ backgroundColor: t.color }}
                    aria-hidden="true"
                  >
                    {t.initials}
                  </span>
                  <div className="text-left">
                    <cite className="not-italic font-semibold text-sm text-(--text-primary)">
                      {t.name}
                    </cite>
                    <p className="text-xs text-(--text-tertiary)">
                      {t.role} · {t.company}
                    </p>
                  </div>
                </footer>
              </motion.blockquote>
            </AnimatePresence>

            {/* Nav arrows */}
            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                onClick={prev}
                className="h-8 w-8 rounded-full flex items-center justify-center border border-(--border-default) hover:border-(--border-hover) transition-colors"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="h-4 w-4 text-(--text-secondary)" />
              </button>
              <div className="flex">
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActive(i)}
                    aria-current={i === active ? "true" : undefined}
                    className="flex size-6 items-center justify-center"
                    aria-label={`Show testimonial ${i + 1}`}
                  >
                    <span
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        i === active ? "w-5 bg-(--brand-rose)" : "w-1.5 bg-(--border-strong)"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <button
                onClick={next}
                className="h-8 w-8 rounded-full flex items-center justify-center border border-(--border-default) hover:border-(--border-hover) transition-colors"
                aria-label="Next testimonial"
              >
                <ChevronRight className="h-4 w-4 text-(--text-secondary)" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
