import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { PROCESS_STEPS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Process",
  description: "Our five-phase methodology: from discovery to measurable results.",
};

export default function ProcessPage() {
  return (
    <SiteShell>
      <div className="pt-32 pb-[var(--spacing-section)]">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          {/* Header */}
          <div className="mb-20 max-w-3xl text-center md:text-left mx-auto md:mx-0">
            <span
              className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase"
              style={{ letterSpacing: "var(--tracking-label)" }}
            >
              Methodology
            </span>
            <h1
              className="mt-3 font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)]"
              style={{
                fontSize: "var(--fs-4xl)",
                lineHeight: 0.95,
                letterSpacing: "var(--tracking-display)",
              }}
            >
              Five phases. Zero handoffs.
            </h1>
            <p className="mt-5 text-[var(--text-secondary)] text-[length:var(--fs-lg)] max-w-xl leading-relaxed mx-auto md:mx-0">
              Every project follows the same sequence. The structure gives us rigour. The people give it soul.
            </p>
          </div>

          {/* Process steps */}
          <div className="flex flex-col gap-0 mb-24">
            {PROCESS_STEPS.map((step, i) => (
              <div
                key={step.number}
                className="group grid grid-cols-1 md:grid-cols-12 gap-6 py-12 border-b border-[var(--border-subtle)] hover:border-[var(--accent-border)] transition-colors"
              >
                <div className="md:col-span-1">
                  <span
                    className="text-[var(--accent-text)] font-[family-name:var(--font-display)] font-bold text-[length:var(--fs-2xl)]"
                    aria-hidden="true"
                  >
                    {step.number}
                  </span>
                </div>
                <div className="md:col-span-3">
                  <h2 className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] text-[length:var(--fs-xl)] group-hover:text-[var(--accent-text)] transition-colors">
                    {step.title}
                  </h2>
                  <p className="mt-2 text-[var(--text-tertiary)] text-[length:var(--fs-sm)]">
                    {step.duration}
                  </p>
                </div>
                <div className="md:col-span-8">
                  <p className="text-[var(--text-secondary)] text-[length:var(--fs-md)] leading-relaxed">
                    {step.description}
                  </p>
                </div>
                {i === PROCESS_STEPS.length - 1 && (
                  <div className="md:col-start-5 md:col-span-8 mt-4">
                    <Button asChild size="lg">
                      <Link href="/contact/">
                        Start a project
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* FAQ-style callout */}
          <div className="bg-[var(--bg-deep)] rounded-2xl p-10 md:p-14">
            <h2
              className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] text-[length:var(--fs-2xl)] mb-6"
              style={{ letterSpacing: "-0.03em" }}
            >
              What makes this different?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-[var(--text-secondary)] text-[length:var(--fs-md)] leading-relaxed">
              <p>
                Most agencies skip discovery or treat it as a formality. We don&apos;t. The first three weeks of every engagement are spent understanding the real problem, not the stated one. It&apos;s the most valuable phase of the process.
              </p>
              <p>
                Design and engineering happen concurrently, not sequentially. Our designers write code and our engineers have design opinions. That means fewer handoff gaps, faster iteration, and work that&apos;s built to ship, not just to present.
              </p>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
