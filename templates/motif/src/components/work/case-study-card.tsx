/*
 * Case-study card — work grid item.
 *
 * Server Component: declarative hover (scale 1.015 on visual panel)
 * migrated from a Motion `cardHover` variant to Tailwind `group-hover`
 * + `transition-transform`. Reduced-motion users are honoured via the
 * `motion-reduce:` Tailwind variants that disable both the transform
 * and the transition — matching the previous Motion `useReducedMotion()`
 * gating. Motif's globals.css does NOT use a universal `*` selector to
 * zero transition-duration (some kits do, but Motif keeps
 * reduce-motion blocks scoped to specific utilities), so the per-class
 * `motion-reduce:` overrides are required here.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { CaseStudy } from "@/lib/site";

interface CaseStudyCardProps {
  study: CaseStudy;
  featured?: boolean;
}

export function CaseStudyCard({ study }: CaseStudyCardProps) {
  return (
    <article>
      <Link
        href={`/work/${study.slug}/`}
        className="group block rounded-2xl overflow-hidden border border-[var(--border-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)]"
        aria-label={`${study.title}: ${study.client} case study`}
      >
        {/* Visual panel — scales on hover via CSS transition. The
            `motion-reduce:*` variants opt out for users with
            `prefers-reduced-motion: reduce`. */}
        <div
          className="relative aspect-[16/9] flex items-end p-7 overflow-hidden transition-transform duration-200 ease-out group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          style={{
            backgroundImage: `linear-gradient(135deg, ${study.gradientFrom} 0%, ${study.gradientTo} 100%)`,
          }}
        >
          {/* Grid texture */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              backgroundImage: `radial-gradient(${study.accentColor.replace(")", " / 0.15)")} 1px, transparent 1px)`,
              backgroundSize: "28px 28px",
            }}
          />

          {/* Accent glow */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              backgroundImage: `radial-gradient(ellipse 70% 60% at 20% 80%, ${study.accentColor.replace(")", " / 0.30)")}, transparent)`,
            }}
          />

          {/* Client badge */}
          <div className="relative flex items-center gap-3 w-full">
            <div
              className="h-9 w-9 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
              style={{
                backgroundColor: study.accentColor,
                color: "var(--accent-foreground)",
              }}
              aria-hidden="true"
            >
              {study.client.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-white/80 text-[length:var(--fs-xs)] font-medium">
                {study.client}
              </p>
              <p className="text-white/50 text-[length:var(--fs-xs)]">
                {study.year}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 bg-[var(--bg-surface)] group-hover:bg-[var(--bg-elevated)] transition-colors">
          <div className="flex items-start justify-between gap-4 mb-3">
            <h3
              className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-[length:var(--fs-md)] leading-snug"
              style={{ letterSpacing: "-0.02em" }}
            >
              {study.title}
            </h3>
            <ArrowRight
              size={16}
              className="shrink-0 mt-1 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] group-hover:translate-x-1 transition-all duration-200"
              aria-hidden="true"
            />
          </div>

          <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] leading-relaxed mb-4 line-clamp-2">
            {study.excerpt}
          </p>

          <div className="flex flex-wrap gap-2" aria-label={`Tags: ${study.tags.join(", ")}`}>
            {study.tags.map((tag) => (
              <Badge key={tag} variant="category" size="sm">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </Link>
    </article>
  );
}
