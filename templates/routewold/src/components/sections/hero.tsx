import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RouteNetwork } from "@/components/ui/route-network";
import { SITE } from "@/lib/site";

/** Home page hero: copy on the left, a live route map on the right. */
const ORBIT_TICKS = [
  { value: "97.2%", label: "On-time", className: "left-3 top-[28%]" },
  { value: "42,318", label: "in flight", className: "right-3 top-[52%]" },
  { value: "+18%", label: "Savings", className: "bottom-[18%] left-[32%]" },
] as const;

export function Hero() {

  return (
    <section
      className="relative overflow-hidden px-4 pb-20 pt-32 sm:px-6 md:pb-28 md:pt-40 lg:px-8"
      aria-label="Hero"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
        {/* ── Left rail ──────────────────────────────────────────────── */}
        <div className="relative">
          <p
            className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/25 bg-[var(--accent-subtle)] px-3 py-1 font-mono text-xs uppercase tracking-[0.08em] text-[var(--accent-text)]"
            style={{ animationDelay: "0ms" }}
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-[var(--accent)]"
            />
            Fleet operations platform
          </p>

          <h1
            className="animate-fade-up font-display text-[clamp(2.75rem,1.4rem+5vw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-[var(--text-primary)]"
            style={{ animationDelay: "80ms" }}
          >
            Every delivery,
            <br />
            <em className="not-italic text-[var(--accent-text)]">on command</em>.
          </h1>

          <p
            className="animate-fade-up mt-6 max-w-[48ch] text-lg leading-[1.5] text-[var(--text-secondary)] md:text-xl"
            style={{ animationDelay: "160ms" }}
          >
            {SITE.name} is the operating system for fleet operations: routing,
            telematics, warehouse, and driver workflows in one console. Ship
            faster, spend less, know where every vehicle is to the second.
          </p>

          <div
            className="animate-fade-up mt-8 flex flex-wrap gap-3"
            style={{ animationDelay: "240ms" }}
          >
            <Button size="lg" asChild>
              <Link href="/register/">
                Start free trial
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="#demo">
                <Play className="size-4" aria-hidden="true" />
                Watch 2-min tour
              </Link>
            </Button>
          </div>

          <div
            className="animate-fade-up mt-10 flex flex-wrap items-center gap-5 font-mono text-xs uppercase tracking-[0.08em] text-[var(--text-tertiary)]"
            style={{ animationDelay: "320ms" }}
          >
            <span className="font-medium text-[var(--text-secondary)]">
              Built for
            </span>
            <span className="h-px w-6 bg-[var(--border-default)]" />
            <span>Vans</span>
            <span className="h-px w-6 bg-[var(--border-default)]" />
            <span>Trucks</span>
            <span className="h-px w-6 bg-[var(--border-default)]" />
            <span>Cold chain</span>
          </div>
        </div>

        {/* ── Right panel: route map and live figures ──────────────── */}
        <div
          className="relative aspect-[5/4] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          aria-hidden="true"
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 65% 40%, var(--accent-subtle), transparent 50%)",
            }}
          />
          <div className="absolute left-4 top-4 z-10 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[var(--text-tertiary)]">
            <span className="size-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
            Live · telemetry feed
          </div>

          <RouteNetwork className="absolute inset-0" />

          {ORBIT_TICKS.map((tick, i) => (
            <div
              key={tick.label}
              className={`animate-fade-up absolute z-10 inline-flex items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-elevated)]/90 px-3 py-2 font-mono text-xs text-[var(--text-secondary)] backdrop-blur ${tick.className}`}
              style={{ animationDelay: `${400 + i * 80}ms` }}
            >
              <span className="size-1.5 rounded-full bg-[var(--accent)]" />
              <span className="font-medium text-[var(--text-primary)]">
                {tick.value}
              </span>
              {tick.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
