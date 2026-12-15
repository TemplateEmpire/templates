/* DEMO_CONTENT */
/*
 * This section contains sample product copy, metrics, and mock UI.
 * Replace all text, claims, and brand references with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
"use client";

import { MotionDiv } from "@/lib/motion";
import { TextScramble } from "@/components/ui/text-scramble";
import { ComparisonSlider } from "@/components/ui/comparison-slider";
import { SITE_CONFIG } from "@/lib/site-config";

const CALLOUTS = [
  {
    title: "Context-aware suggestions",
    description:
      `${SITE_CONFIG.name} reads your document structure and tone before suggesting.`,
  },
  {
    title: "Team-wide voice consistency",
    description:
      "Set brand guidelines once. Every team member writes on-brand.",
  },
  {
    title: `${SITE_CONFIG.marketing.integrationsCount}+ integrations`,
    description:
      "Native connectors for the most common docs, CMS, chat, and issue-tracker tools in your workflow.",
  },
];

/** Styled UI mockup with a brand editor and AI suggestions panel */
function EditorMockup() {
  return (
    <div className="flex h-full min-h-[400px] overflow-hidden rounded-2xl border-2 border-(--glass-15) bg-[var(--bg-surface)] brand-glow-card md:min-h-[500px]">
      {/* Sidebar */}
      <div className="hidden w-48 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 md:block">
        <div className="mb-6 flex items-center gap-2">
          <div className="h-6 w-6 rounded-md bg-[var(--brand-accent)]" />
          <span className="font-display text-sm font-semibold text-[var(--text-primary)]">{SITE_CONFIG.name}</span>
        </div>
        {["Documents", "Templates", "Brand Voice", "Team", "Settings"].map(
          (item, i) => (
            <div
              key={item}
              className={`mb-1 rounded-lg px-3 py-2 text-xs ${
                i === 0
                  ? "bg-[var(--brand-accent)]/10 text-[var(--brand-accent-text)] font-medium"
                  : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
              }`}
            >
              {item}
            </div>
          ),
        )}
      </div>

      {/* Main editor area */}
      <div className="flex flex-1 flex-col">
        {/* Toolbar */}
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-2.5">
          <div className="flex gap-1">
            {["B", "I", "U"].map((btn) => (
              <div
                key={btn}
                className="flex h-7 w-7 items-center justify-center rounded text-xs font-bold text-[var(--text-tertiary)]"
              >
                {btn}
              </div>
            ))}
          </div>
          <div className="h-4 w-px bg-[var(--border-subtle)]" />
          <div className="ml-auto rounded-lg bg-[var(--brand-accent)] px-3 py-1 text-xs font-medium text-brand-accent-foreground">
            AI Suggest
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 p-6">
          <div className="mb-4 h-3 w-3/4 rounded bg-[var(--text-primary)]/15" />
          <div className="mb-3 h-2.5 w-full rounded bg-[var(--text-primary)]/8" />
          <div className="mb-3 h-2.5 w-5/6 rounded bg-[var(--text-primary)]/8" />
          <div className="mb-6 h-2.5 w-2/3 rounded bg-[var(--text-primary)]/8" />

          {/* AI suggestion highlight */}
          <div className="mb-4 rounded-lg border border-[var(--brand-accent)]/20 bg-[var(--brand-accent)]/5 p-3">
            <div className="mb-2 flex items-center gap-2">
              <div className="h-4 w-4 rounded-full bg-[var(--glass-15)]" />
              <TextScramble
                charset="default"
                speed={35}
                className="text-xs font-medium text-[var(--brand-accent-text)]"
              >
                {`${SITE_CONFIG.name} suggests`}
              </TextScramble>
            </div>
            <div className="mb-2 h-2.5 w-full rounded bg-[var(--glass-10)]" />
            <div className="h-2.5 w-4/5 rounded bg-[var(--glass-10)]" />
          </div>

          <div className="mb-3 h-2.5 w-full rounded bg-[var(--text-primary)]/8" />
          <div className="mb-3 h-2.5 w-3/4 rounded bg-[var(--text-primary)]/8" />
        </div>
      </div>

      {/* Right AI panel */}
      <div className="hidden w-56 shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:block">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
          AI Analysis
        </p>
        {[
          { label: "Tone", value: "Professional" },
          { label: "Readability", value: "Grade 8" },
          { label: "Voice Match", value: "94%" },
        ].map((item) => (
          <div
            key={item.label}
            className="mb-3 rounded-lg bg-[var(--bg-surface)] p-2.5"
          >
            <div className="text-[10px] text-[var(--text-tertiary)]">
              {item.label}
            </div>
            <div className="text-sm font-medium text-[var(--text-primary)]">
              {item.value}
            </div>
          </div>
        ))}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
          <div
            className="h-full rounded-full bg-[var(--brand-accent)]"
            style={{ width: "94%" }}
          />
        </div>
      </div>
    </div>
  );
}

export function ProductProof() {
  return (
    <section id="product-proof" className="page-section relative w-full" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-6">
        <EditorMockup />
      </div>

      {/* Before / After comparison slider */}
      <div className="mx-auto max-w-3xl px-6" style={{ marginTop: 'clamp(2rem, 4vh, 5rem)' }}>
        <div className="mx-auto mb-8 max-w-xl text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
            See the difference
          </p>
          <h3 className="font-display text-2xl font-normal tracking-tight md:text-3xl">
            From rough draft to polished copy
          </h3>
        </div>
        <ComparisonSlider
          initialPosition={35}
          beforeLabel="Before AI"
          afterLabel={`After ${SITE_CONFIG.name}`}
          beforeContent={
            <div className="flex min-h-[260px] flex-col justify-center rounded-2xl bg-[var(--bg-surface)] p-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
                Draft v1: rough notes
              </p>
              <p className="mb-4 font-display text-lg font-semibold text-[var(--text-tertiary)]">
                Product Update Email
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Hey everyone, we shipped some new stuff this week. There are a
                few updates to the dashboard and we also fixed some bugs that
                people were complaining about. The new feature lets you do
                reports or something. Let us know what you think I guess.
              </p>
            </div>
          }
          afterContent={
            <div className="flex min-h-[260px] flex-col justify-center rounded-2xl bg-[var(--bg-surface)] p-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                Polished by {SITE_CONFIG.name}
              </p>
              <p className="mb-4 font-display text-lg font-semibold text-[var(--text-primary)]">
                Product Update Email
              </p>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                This week we shipped{" "}
                <span className="font-medium text-[var(--brand-accent-text)]">
                  three powerful updates
                </span>{" "}
                designed to help you move faster. The new{" "}
                <span className="font-medium text-[var(--brand-accent-text)]">
                  Analytics Dashboard
                </span>{" "}
                gives your team real-time visibility into key metrics, while
                targeted bug fixes ensure a smoother, more reliable experience.
                We would love to hear your feedback.
              </p>
            </div>
          }
        />
      </div>

      {/* 3 feature callouts below */}
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-6 md:grid-cols-3" style={{ marginTop: 'clamp(2rem, 4vh, 5rem)' }}>
        {CALLOUTS.map((item, i) => (
          <MotionDiv
            key={item.title}
            initial={{ y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
          >
            <div>
              <div
                className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5 transition-shadow duration-300 brand-glow-hover dark:border-(--glass-12) dark:bg-(--brand-surface-tint)"
              >
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.description}
                </p>
              </div>
            </div>
          </MotionDiv>
        ))}
      </div>
    </section>
  );
}
