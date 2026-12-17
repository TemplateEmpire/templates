/* DEMO_CONTENT
 * PropertyCollage — decorative right-column on the login page. Shows a
 * 2×2 portfolio collage with TONIGHT / MTD stats below, framed in the
 * travel-magazine identity (warm tangerine glow, gradient initial avatars).
 * Static slice of locale-mock-data.ts kept inline so the login page stays
 * self-contained and small.
 */
"use client";

import { Home } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";

const COLLAGE_PROPERTIES = [
  { name: "The Tangerine Loft", city: "Lisbon, Portugal",  initial: "T", occupancy: 87 },
  { name: "Casa Marisol",        city: "Cascais, Portugal", initial: "C", occupancy: 76 },
  { name: "Bali Sunset Bungalows", city: "Canggu, Indonesia", initial: "B", occupancy: 84 },
  { name: "Mistral House",       city: "Aix-en-Provence, France", initial: "M", occupancy: 73 },
] as const;

export function PropertyCollage() {
  return (
    <div className="relative h-full overflow-hidden rounded-3xl border border-white/8 bg-[var(--bg-surface)]">
      {/* Ambient warm tangerine glow */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.4]} radius={[0.6, 0.55]} intensity={0.18} />
        </div>
        <div className="dark:hidden absolute inset-0 bg-gradient-to-br from-[var(--brand-accent)]/8 via-[var(--bg-surface)] to-[var(--bg-elevated)]" />
      </div>

      <div className="relative z-10 flex h-full flex-col p-10">
        <div className="mb-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--brand-accent)]/20 bg-[var(--brand-accent)]/8 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            Property portfolio
          </div>
          <h2 className="font-display text-2xl font-normal tracking-tight text-[var(--text-primary)] md:text-3xl">
            Your stays,{" "}
            <span className="italic text-[var(--brand-accent)]">in step</span>
          </h2>
          <p className="mt-2 max-w-[36ch] text-sm text-[var(--text-secondary)] leading-relaxed">
            Sign in to your dashboard. Channel sync, reservations, and guest messaging, exactly
            where you left them.
          </p>
        </div>

        {/* Property card collage */}
        <div className="grid flex-1 grid-cols-2 gap-3" aria-hidden="true">
          {COLLAGE_PROPERTIES.map((p, i) => (
            <div
              key={p.name}
              className="relative overflow-hidden rounded-xl border border-white/8 bg-[var(--bg-elevated)] p-4 transition-all"
              style={{ transform: `translateY(${i % 2 === 0 ? 0 : 12}px)` }}
            >
              <div
                className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg text-base font-semibold"
                style={{
                  background:
                    "linear-gradient(135deg, color-mix(in oklch, var(--brand-accent) 60%, transparent), color-mix(in oklch, var(--brand-accent) 25%, transparent))",
                  color: "var(--bg-deep)",
                }}
              >
                {p.initial}
              </div>
              <p className="truncate text-sm font-medium text-[var(--text-primary)]">{p.name}</p>
              <p className="truncate text-xs text-[var(--text-tertiary)]">{p.city}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs font-semibold" style={{ color: "var(--brand-accent-text)" }}>
                  {p.occupancy}%
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                  occupancy
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-white/8 pt-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
              Tonight
            </p>
            <p className="font-mono text-base font-semibold text-[var(--text-primary)]">
              73% occupied
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
              MTD
            </p>
            <p className="font-mono text-base font-semibold text-[var(--text-primary)]">$18.4K</p>
          </div>
        </div>
      </div>
    </div>
  );
}
