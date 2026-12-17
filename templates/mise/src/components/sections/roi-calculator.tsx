/* DEMO_CONTENT
 * ROI calculator — replace metric claims with your own verified figures.
 * F&B model: covers per service × no-show reduction × avg check = annual saved revenue.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState, useId } from "react";
import { MotionDiv } from "@/lib/motion";
import { useMotionSafe } from "@/lib/motion";
import { AmbientGlow } from "@/components/ui/ambient-glow";

/* No-show reduction percentage (representative — 18% from kit-spec ROI bar) */
const NO_SHOW_REDUCTION = 0.18;
/* Service days per year (open 6 days/week, 52 weeks - 4 weeks closure) */
const SERVICE_DAYS_PER_YEAR = 290;
/* Default covers per service */
const DEFAULT_COVERS_PER_SERVICE = 80;
/* Default average check ($) */
const DEFAULT_AVG_CHECK = 42;
/* Baseline no-show rate to apply reduction against (~10% industry average) */
const BASELINE_NO_SHOW_RATE = 0.10;

function formatCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}k`;
  return `$${n}`;
}

export function RoiCalculator() {
  const isMotionSafe = useMotionSafe();
  const baseId = useId();

  const [coversPerService, setCoversPerService] = useState(DEFAULT_COVERS_PER_SERVICE);
  const [avgCheck, setAvgCheck] = useState(DEFAULT_AVG_CHECK);

  /* Recovered covers/year = covers × baseline_no_show × reduction × service_days */
  const recoveredCoversPerYear = Math.round(
    coversPerService * BASELINE_NO_SHOW_RATE * NO_SHOW_REDUCTION * SERVICE_DAYS_PER_YEAR
  );
  const annualRevenue = recoveredCoversPerYear * avgCheck;
  const monthlyRevenue = Math.round(annualRevenue / 12);
  const recoveredCoversPerMonth = Math.round(recoveredCoversPerYear / 12);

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
        <MotionDiv
          className="mx-auto mb-10 max-w-2xl text-center"
          initial={isMotionSafe ? { opacity: 0, y: 24 } : undefined}
          whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            {/* [DEMO_CONTENT: replace metric claim below with your own before publishing] */}
            ROI calculator
          </p>
          <h2
            id="roi-heading"
            className="mb-4 font-display font-normal tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)" }}
          >
            See what your service{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              recovers
            </span>
          </h2>
          <p className="text-(--text-secondary)" style={{ fontSize: "clamp(0.95rem, 1vw + 0.5rem, 1.125rem)" }}>
            {/* [DEMO_CONTENT: 18% no-show reduction is representative — replace with verified figure] */}
            Based on an 18% reduction in no-shows from confirmation flows and waitlist auto-fill.
          </p>
        </MotionDiv>

        <MotionDiv
          className="overflow-hidden rounded-2xl border border-white/8 bg-(--bg-surface)"
          initial={isMotionSafe ? { opacity: 0, y: 28 } : undefined}
          whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="grid md:grid-cols-2">
            {/* Left: controls */}
            <div className="border-b border-white/6 p-8 md:border-b-0 md:border-r">
              <p className="mb-8 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">
                Your venue
              </p>

              {/* Covers per service slider */}
              <div className="mb-8">
                <div className="mb-3 flex items-baseline justify-between">
                  <label
                    htmlFor={`${baseId}-covers`}
                    className="text-sm font-medium text-(--text-primary)"
                  >
                    Covers per service
                  </label>
                  <span
                    className="font-display text-2xl font-normal"
                    style={{ color: "var(--brand-accent-text)" }}
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    {coversPerService}
                  </span>
                </div>
                <input
                  id={`${baseId}-covers`}
                  type="range"
                  min={20}
                  max={400}
                  step={10}
                  value={coversPerService}
                  onChange={(e) => setCoversPerService(Number(e.target.value))}
                  className="w-full accent-(--brand-accent)"
                  style={{ accentColor: "var(--brand-accent)" }}
                  aria-valuemin={20}
                  aria-valuemax={400}
                  aria-valuenow={coversPerService}
                  aria-valuetext={`${coversPerService} covers per service`}
                />
                <div className="mt-1 flex justify-between text-[10px] text-(--text-tertiary)">
                  <span>20</span>
                  <span>400+</span>
                </div>
              </div>

              {/* Avg check slider */}
              <div>
                <div className="mb-3 flex items-baseline justify-between">
                  <label
                    htmlFor={`${baseId}-check`}
                    className="text-sm font-medium text-(--text-primary)"
                  >
                    Average check per cover
                  </label>
                  <span
                    className="font-display text-2xl font-normal"
                    style={{ color: "var(--brand-accent-text)" }}
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    ${avgCheck}
                  </span>
                </div>
                <input
                  id={`${baseId}-check`}
                  type="range"
                  min={15}
                  max={250}
                  step={5}
                  value={avgCheck}
                  onChange={(e) => setAvgCheck(Number(e.target.value))}
                  className="w-full"
                  style={{ accentColor: "var(--brand-accent)" }}
                  aria-valuemin={15}
                  aria-valuemax={250}
                  aria-valuenow={avgCheck}
                  aria-valuetext={`$${avgCheck} per cover`}
                />
                <div className="mt-1 flex justify-between text-[10px] text-(--text-tertiary)">
                  <span>$15</span>
                  <span>$250</span>
                </div>
              </div>

              {/* Assumption note */}
              <p className="mt-8 text-[11px] text-(--text-tertiary) leading-relaxed">
                {/* [DEMO_CONTENT: replace assumptions before publishing] */}
                Assumes ~10% baseline no-show rate, 290 service days per year, and an 18%
                no-show reduction. Actual results vary by venue and channel mix.
              </p>
            </div>

            {/* Right: output */}
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">
                Annual revenue recovered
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
                aria-label={`Annual revenue recovered: ${formatCurrency(annualRevenue)}`}
              >
                {formatCurrency(annualRevenue)}
              </div>
              <p className="mb-8 text-sm text-(--text-tertiary)">per year, per venue</p>

              {/* Breakdown chips */}
              <div className="flex flex-wrap justify-center gap-3">
                <div className="rounded-xl border border-white/8 bg-(--bg-elevated) px-4 py-3 text-center">
                  <p className="text-lg font-semibold text-(--text-primary)">
                    {recoveredCoversPerMonth}
                  </p>
                  <p className="text-[10px] text-(--text-tertiary)">covers / month</p>
                </div>
                <div className="rounded-xl border border-white/8 bg-(--bg-elevated) px-4 py-3 text-center">
                  <p className="text-lg font-semibold text-(--text-primary)">
                    {formatCurrency(monthlyRevenue)}
                  </p>
                  <p className="text-[10px] text-(--text-tertiary)">per month</p>
                </div>
                <div className="rounded-xl border border-white/8 bg-(--bg-elevated) px-4 py-3 text-center">
                  <p className="text-lg font-semibold text-(--text-primary)">
                    {recoveredCoversPerYear}
                  </p>
                  <p className="text-[10px] text-(--text-tertiary)">covers / year</p>
                </div>
              </div>
            </div>
          </div>
        </MotionDiv>
      </div>
    </section>
  );
}
