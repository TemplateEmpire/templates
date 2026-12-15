/* DEMO_CONTENT */
/*
 * This section contains sample marketing copy for demonstration.
 * Replace all text and claims with your own before publishing.
 * See DEMO_CONTENT.md for the complete replacement checklist.
 */
"use client";

import { Check } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { SITE_CONFIG } from "@/lib/site-config";
import { API_FEATURES } from "./api-showcase-constants";
import { ApiShowcaseCodeCard } from "./api-showcase-code-card";
import { ApiShowcaseSettingsCard } from "./api-showcase-settings-card";
import { StreamingText } from "@/components/ui/streaming-text";

const STREAMING_OUTPUTS = [
  "Drafting launch copy with your brand voice...",
  "Checking claims against source documents...",
  "Returning structured JSON, markdown, and citations...",
];

export function ApiShowcase() {
  return (
    <section className="page-section relative px-6" id="api" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl">
        {/* Section header */}
        <MotionDiv
          className="max-w-2xl"
          style={{ marginBottom: 'clamp(2rem, 4vh, 4rem)' }}
          initial={{ y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-(--text-secondary)">
            Developer experience
          </p>
          <h2 className="font-display text-3xl font-normal tracking-tight md:text-4xl">
            Everything you need to{" "}
            <span
              style={{
                background:
                  "linear-gradient(135deg, var(--brand-accent), var(--brand-accent-secondary))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              ship with {SITE_CONFIG.name}
            </span>
          </h2>
        </MotionDiv>

        <div className="flex flex-col" style={{ gap: 'clamp(2rem, 4vh, 5rem)' }}>
          {/* Row 1: Text left, Code right */}
          <div className="flex flex-col items-center gap-10 lg:flex-row" style={{ gap: 'clamp(1.5rem, 3vh, 4rem)' }}>
            {/* Text side */}
            <MotionDiv
              className="flex-[0.55] min-w-0"
              initial={{ y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
            >
              <p className="mb-4 font-mono text-xs uppercase tracking-widest text-(--text-secondary)">
                Built for developers
              </p>
              <h3 className="mb-5 font-display text-2xl font-normal tracking-tight md:text-3xl">
                Ship with the{" "}
                <span
                  style={{
                    background:
                      "linear-gradient(135deg, var(--brand-accent), var(--brand-accent-secondary))",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {SITE_CONFIG.name} API
                </span>
              </h3>
              <p className="mb-8 max-w-md text-lg text-(--text-secondary)">
                Integrate world-class AI generation directly into your product
                with a single API call. Stream results, customise voice, control
                output length. All from one endpoint.
              </p>

              <ul className="space-y-3">
                {API_FEATURES.developer.map((f) => (
                  <li
                    key={f.label}
                    className="flex items-center gap-3 text-sm text-(--text-secondary)"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-(--border-primary) bg-(--glass-5) text-xs text-(--text-secondary)">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {f.label}
                  </li>
                ))}
              </ul>
            </MotionDiv>

            {/* Visual side: code card */}
            <MotionDiv
              className="relative flex-[0.45] min-w-0 w-full"
              initial={{ y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <ApiShowcaseCodeCard />
            </MotionDiv>
          </div>

          {/* Row 2: Visual left, Text right (reversed) */}
          <div className="flex flex-col items-center gap-10 lg:flex-row-reverse" style={{ gap: 'clamp(1.5rem, 3vh, 4rem)' }}>
            {/* Text side */}
            <MotionDiv
              className="flex-[0.55] min-w-0"
              initial={{ y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
            >
              <p className="mb-4 font-mono text-xs uppercase tracking-widest text-(--text-secondary)">
                Total control
              </p>
              <h3 className="mb-5 font-display text-2xl font-normal tracking-tight md:text-3xl">
                Fine-tune every detail
              </h3>
              <p className="mb-8 max-w-md text-lg text-(--text-secondary)">
                Adjust tone, format, and length to match your brand voice
                exactly. {SITE_CONFIG.name} adapts to your style guide so every piece of
                content feels like it was written in-house.
              </p>

              <ul className="space-y-3">
                {API_FEATURES.control.map((f) => (
                  <li
                    key={f.label}
                    className="flex items-center gap-3 text-sm text-(--text-secondary)"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-(--border-primary) bg-(--glass-5) text-xs text-(--text-secondary)">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {f.label}
                  </li>
                ))}
              </ul>
            </MotionDiv>

            {/* Visual side: configuration panel */}
            <MotionDiv
              className="relative flex-[0.45] min-w-0 w-full"
              initial={{ y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <ApiShowcaseSettingsCard />
            </MotionDiv>
          </div>

          {/* Row 3 - Streaming output */}
          <div className="flex flex-col items-center gap-10 lg:flex-row" style={{ gap: 'clamp(1.5rem, 3vh, 4rem)' }}>
            <MotionDiv
              className="flex-[0.55] min-w-0"
              initial={{ y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
            >
              <p className="mb-4 font-mono text-xs uppercase tracking-widest text-(--text-secondary)">
                Streaming by default
              </p>
              <h3 className="mb-5 font-display text-2xl font-normal tracking-tight md:text-3xl">
                Show progress as the model thinks
              </h3>
              <p className="mb-8 max-w-md text-lg text-(--text-secondary)">
                Stream tokens into your editor, show retrieval context as it arrives,
                and keep long-running workflows feeling responsive instead of frozen.
              </p>
              <ul className="space-y-3">
                {["SSE streaming responses", "Source-aware status updates", "Works in API and dashboard flows"].map((label) => (
                  <li key={label} className="flex items-center gap-3 text-sm text-(--text-secondary)">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-(--border-primary) bg-(--glass-5) text-xs text-(--text-secondary)">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </MotionDiv>

            <MotionDiv
              className="relative flex-[0.45] min-w-0 w-full"
              initial={{ y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <div className="overflow-hidden rounded-2xl border border-(--glass-10) bg-(--bg-surface) shadow-2xl shadow-black/40">
                <div className="flex items-center justify-between border-b border-(--glass-8) px-4 py-3">
                  <span className="font-mono text-xs text-(--text-tertiary)">stream.response</span>
                  <span className="rounded-full bg-severity-success/10 px-2 py-0.5 text-xs text-severity-success">live</span>
                </div>
                <div className="space-y-4 p-6">
                  <div className="rounded-xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 p-4">
                    <p className="mb-2 font-mono text-xs uppercase tracking-wider text-(--brand-accent-text)">
                      Output stream
                    </p>
                    <p className="min-h-14 text-sm leading-relaxed text-(--text-secondary)">
                      <StreamingText
                        phrases={STREAMING_OUTPUTS}
                        speed={28}
                        deleteSpeed={18}
                        pauseMs={1100}
                        className="text-(--text-secondary)"
                      />
                    </p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      ["first token", "180ms"],
                      ["chunks", "42"],
                      ["sources", "6"],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl bg-(--glass-5) p-3">
                        <p className="text-xs text-(--text-tertiary)">{label}</p>
                        <p className="mt-1 font-mono text-sm text-(--text-primary)">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </MotionDiv>
          </div>
        </div>

        {/* Docs link */}
        <MotionDiv
          className="mt-16 mb-4 text-center"
          initial={{ y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <a
              href="/docs/"
              className="inline-flex items-center gap-2 text-sm font-medium text-(--brand-accent-text) transition-colors hover:text-(--brand-accent-text) min-h-12 px-4"
            >
              Read the API docs →
            </a>
        </MotionDiv>
      </div>
    </section>
  );
}
