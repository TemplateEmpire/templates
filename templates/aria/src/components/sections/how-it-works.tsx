/* DEMO_CONTENT */
/*
 * This section contains sample marketing copy for demonstration.
 * Replace all text and claims with your own before publishing.
 * See DEMO_CONTENT.md for the complete replacement checklist.
 */
"use client";

import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { VISUALS } from "./how-it-works-visuals";
import { SITE_CONFIG } from "@/lib/site-config";

const STEPS = [
  {
    number: "01",
    title: "Connect your workspace",
    description:
      "Link the docs, knowledge bases, and chat tools your team already uses. Setup takes under five minutes - no engineering required.",
  },
  {
    number: "02",
    title: "Set your brand voice",
    description: `${SITE_CONFIG.name} reads a handful of your best documents and builds a voice profile your whole team writes from. Editable any time as your brand evolves.`,
  },
  {
    number: "03",
    title: "Write with confidence",
    description:
      "Draft, rewrite, and review inside your existing editor. Every suggestion comes with a voice-match score so you ship copy that sounds like you, not like AI.",
  },
] as const;

/**
 * Three steps, stacked and readable at any scroll position.
 *
 * This was previously a ScrollTrigger timeline that pinned the section and
 * scrubbed between steps. At most scroll positions it rendered overlapping,
 * half-faded step text, so the section could not simply be read. The layout
 * below already existed as the reduced-motion fallback and is the better
 * presentation for everyone, so it is now the only implementation.
 *
 * Each step gets one `RevealOnScroll` fade-up, which is the kit's single
 * entrance system. Motion users and reduced-motion users now see the same
 * layout, differing only by that entrance.
 *
 * The `id` matters: the footer links to `/#how-it-works`. The old fallback
 * omitted it, so anyone on reduced motion had a footer link that scrolled
 * nowhere.
 */
export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="px-6"
      style={{
        paddingTop: "clamp(3rem, 6vh, 8rem)",
        paddingBottom: "clamp(3rem, 6vh, 8rem)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-[var(--text-secondary)]">
          How it works
        </p>
        <h2
          className="font-display text-4xl font-normal tracking-tight md:text-5xl"
          style={{ marginBottom: "clamp(2rem, 4vh, 4rem)" }}
        >
          Three steps to better writing.
        </h2>
        <div className="flex flex-col" style={{ gap: "clamp(2rem, 4vh, 4rem)" }}>
          {STEPS.map((step, i) => {
            const Visual = VISUALS[i];
            if (!Visual) return null;
            return (
              <RevealOnScroll key={step.number} variant="fade-up">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-12">
                  <div className="lg:w-16 shrink-0">
                    <span className="font-display text-5xl font-bold text-[var(--brand-accent-text)]">
                      /{step.number}
                    </span>
                  </div>
                  <div className="flex-1">
                    <Visual />
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-2 font-display text-2xl font-semibold">
                      {step.title}
                    </h3>
                    <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                      {step.description}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
