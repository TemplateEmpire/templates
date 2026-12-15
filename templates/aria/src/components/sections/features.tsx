/* DEMO_CONTENT */
/*
 * This section contains sample marketing copy for demonstration.
 * Replace all text and claims with your own before publishing.
 * See DEMO_CONTENT.md for the complete replacement checklist.
 */
// No "use client" here: nothing in this file uses state, effects or handlers.
// AmbientGlow declares its own client boundary.

import { FeatureBento, type FeatureBentoItem } from "@/components/ui/feature-bento";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

const FEATURES: FeatureBentoItem[] = [
  {
    label: "Speed",
    title: "Drafts in seconds, not hours",
    description:
      `${SITE_CONFIG.name} writes a full first draft in under thirty seconds - emails, docs, landing copy, release notes - so the slow part of writing stops being the typing.`,
  },
  {
    label: "Security",
    title: "Built-in privacy",
    description: "Encrypted at rest and in transit. Your content never trains shared models. Continuous monitoring, audit-ready logging, and data-residency options across EU and US regions on Enterprise.",
  },
  {
    label: "Ecosystem",
    title: "Wired into your stack",
    description: "Native integrations for docs, knowledge bases, chat, and issue trackers - plus a REST API, webhooks, and a browser extension that puts the assistant inside any text field.",
  },
  {
    label: "Intelligence",
    title: "Context-aware AI",
    description: `${SITE_CONFIG.name} reads the document you're in, the documents you cite, and the brand profile you've trained - then writes the way your team actually writes, not the way an LLM thinks you should.`,
  },
  {
    label: "Teamwork",
    title: "On-brand across the whole team",
    description: "Invite editors and viewers, assign roles, and share a single brand-voice profile so every team member writes on-brand. Per-role permissions keep ownership clear without slowing anyone down.",
  },
  {
    label: "Conversion",
    title: "Test what wins",
    description:
      "Generate variants, ship them as A/B tests through your existing tools, and feed the winner back into your brand profile. The model gets sharper with every campaign.",
  },
  {
    label: "Developer",
    title: "API-first",
    description: "One streaming endpoint covers drafting, rewriting, summarising, and tone-shifting. SDKs for TypeScript, Python, and Go. Rate limits scale with plan tier.",
  },
  {
    label: "Global",
    title: "Twelve languages, one voice",
    description: "Generate content in twelve supported languages with the same brand profile applied across all of them. Your French release notes sound like the team that wrote your English ones.",
  },
];

export function Features() {
  // Parallax removed. It moved the decorative glow and grid overlay against the
  // scroll, which is texture rather than information, and it was the last thing
  // in the kit pulling in gsap.

  return (
    <section
      id="features"
      className="page-section relative px-6"
      style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="features-grid-overlay section-grid-overlay absolute inset-0" />
      </div>

      <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 -translate-x-1/2" aria-hidden="true">
        <div className="hidden dark:block w-[700px] h-[500px]">
          <AmbientGlow centre={[0.5, 0.5]} radius={[0.7, 0.5]} intensity={0.14} className="features-glow" />
        </div>
        <div className="features-glow dark:hidden h-[500px] w-[700px] rounded-full bg-(--brand-accent) opacity-[0.06] blur-[140px]" />
      </div>

      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center animate-enter" style={{ marginBottom: "clamp(2rem, 4vh, 4rem)" }}>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
            Everything you need
          </p>
          <h2 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Built for the way teams actually work
          </h2>
          <p className="text-muted-foreground text-lg">
            Everything a modern writing team needs - from the first draft to the final ship.
          </p>
        </div>

        <FeatureBento items={FEATURES} />
      </div>
    </section>
  );
}
