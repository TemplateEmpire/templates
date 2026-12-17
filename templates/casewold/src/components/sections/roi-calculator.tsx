/*
 * DEMO_CONTENT
 * ROI calculator — replace metric claims with your own verified figures. See
 * CUSTOMIZATION.md for guidance.
 *
 * The slider state (`teamSize`, `hourlyRate`) keeps this section a Client
 * Component.
 */
"use client";

import { useState, useId } from "react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

/* Hours saved per lawyer/week (conservative estimate) */
const DEFAULT_HOURS_SAVED = 8;
/* Average billing rate (USD/hr) */
const DEFAULT_HOURLY_RATE = 285;
/* Default team size */
const DEFAULT_TEAM_SIZE = 5;

function formatCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}k`;
  return `$${n}`;
}

export function RoiCalculator() {
  const baseId = useId();

  const [teamSize, setTeamSize] = useState(DEFAULT_TEAM_SIZE);
  const [hourlyRate, setHourlyRate] = useState(DEFAULT_HOURLY_RATE);

  const weeklyHoursSaved = teamSize * DEFAULT_HOURS_SAVED;
  const annualSavings = weeklyHoursSaved * hourlyRate * 52;
  const monthlySavings = Math.round(annualSavings / 12);

  return (
    <section
      className="relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="roi-heading"
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.5]} radius={[0.8, 0.5]} intensity={0.08} />
        </div>
      </div>

      <div className="mx-auto max-w-4xl">
        <RevealOnScroll variant="fade-up" className="mx-auto mb-10 max-w-2xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            {/* [DEMO_CONTENT: replace metric claim below with your own before publishing] */}
            ROI calculator
          </p>
          <h2
            id="roi-heading"
            className="mb-4 font-display font-normal tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)" }}
          >
            See what your firm{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              recovers
            </span>
          </h2>
          <p className="text-(--text-secondary)" style={{ fontSize: "clamp(0.95rem, 1vw + 0.5rem, 1.125rem)" }}>
            {/* [DEMO_CONTENT: "8 hours" is a representative estimate — replace with your verified benchmark] */}
            An example, based on saving 8 hours of admin per lawyer each week.
          </p>
        </RevealOnScroll>

        <RevealOnScroll
          variant="fade-up"
          delayMs={120}
          className="overflow-hidden rounded-2xl border border-tint/8 bg-(--bg-surface)"
        >
          <div className="grid md:grid-cols-2">
            {/* Left: controls */}
            <div className="border-b border-tint/6 p-8 md:border-b-0 md:border-r">
              <p className="mb-8 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">
                Your firm
              </p>

              {/* Team size slider */}
              <div className="mb-8">
                <div className="mb-3 flex items-baseline justify-between">
                  <label
                    htmlFor={`${baseId}-team`}
                    className="text-sm font-medium text-(--text-primary)"
                  >
                    Lawyers on your team
                  </label>
                  <span
                    className="font-display text-2xl font-normal"
                    style={{ color: "var(--brand-accent-text)" }}
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    {teamSize}
                  </span>
                </div>
                <input
                  id={`${baseId}-team`}
                  type="range"
                  min={1}
                  max={50}
                  step={1}
                  value={teamSize}
                  onChange={(e) => setTeamSize(Number(e.target.value))}
                  className="range-slider w-full"
                  aria-valuemin={1}
                  aria-valuemax={50}
                  aria-valuenow={teamSize}
                  aria-valuetext={`${teamSize} lawyers`}
                />
                <div className="mt-1 flex justify-between text-[10px] text-(--text-tertiary)">
                  <span>Solo</span>
                  <span>50+</span>
                </div>
              </div>

              {/* Hourly rate slider */}
              <div>
                <div className="mb-3 flex items-baseline justify-between">
                  <label
                    htmlFor={`${baseId}-rate`}
                    className="text-sm font-medium text-(--text-primary)"
                  >
                    Average billing rate
                  </label>
                  <span
                    className="font-display text-2xl font-normal"
                    style={{ color: "var(--brand-accent-text)" }}
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    ${hourlyRate}/hr
                  </span>
                </div>
                <input
                  id={`${baseId}-rate`}
                  type="range"
                  min={100}
                  max={1000}
                  step={25}
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="range-slider w-full"
                  aria-valuemin={100}
                  aria-valuemax={1000}
                  aria-valuenow={hourlyRate}
                  aria-valuetext={`$${hourlyRate} per hour`}
                />
                <div className="mt-1 flex justify-between text-[10px] text-(--text-tertiary)">
                  <span>$100/hr</span>
                  <span>$1,000/hr</span>
                </div>
              </div>

              {/* Assumption note */}
              <p className="mt-8 text-[11px] text-(--text-tertiary) leading-relaxed">
                {/* [DEMO_CONTENT: 8hr/week saving is a representative estimate — replace before publishing] */}
                Assumes 8 hrs/week admin time recaptured per lawyer.
                Actual results will vary by practice size and workflow.
              </p>
            </div>

            {/* Right: output */}
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">
                Annual billable time recovered
              </p>

              {/* Big number */}
              <div
                className="mb-1 font-display font-normal leading-none tracking-tight"
                style={{
                  fontSize: "clamp(3rem, 6vw + 1rem, 5rem)",
                  color: "var(--brand-accent-text)",
                  textShadow: "0 0 60px color-mix(in oklch, var(--brand-accent) 30%, transparent)",
                }}
                aria-live="polite"
                aria-atomic="true"
                aria-label={`Annual savings: ${formatCurrency(annualSavings)}`}
              >
                {formatCurrency(annualSavings)}
              </div>
              <p className="mb-8 text-sm text-(--text-tertiary)">per year</p>

              {/* Breakdown chips */}
              <div className="flex flex-wrap justify-center gap-3">
                <div className="rounded-xl border border-tint/8 bg-(--bg-elevated) px-4 py-3 text-center">
                  <p className="text-lg font-semibold text-(--text-primary)">
                    {weeklyHoursSaved}h
                  </p>
                  <p className="text-[10px] text-(--text-tertiary)">saved per week</p>
                </div>
                <div className="rounded-xl border border-tint/8 bg-(--bg-elevated) px-4 py-3 text-center">
                  <p className="text-lg font-semibold text-(--text-primary)">
                    {formatCurrency(monthlySavings)}
                  </p>
                  <p className="text-[10px] text-(--text-tertiary)">per month</p>
                </div>
                <div className="rounded-xl border border-tint/8 bg-(--bg-elevated) px-4 py-3 text-center">
                  <p className="text-lg font-semibold text-(--text-primary)">
                    {teamSize * DEFAULT_HOURS_SAVED * 52}h
                  </p>
                  <p className="text-[10px] text-(--text-tertiary)">billed hours recovered</p>
                </div>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
