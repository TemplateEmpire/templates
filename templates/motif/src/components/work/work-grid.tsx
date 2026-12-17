"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { CaseStudyCard } from "./case-study-card";
import { CASE_STUDIES, type CaseStudyCategory } from "@/lib/site";
import { cn } from "@/lib/utils";
import { fadeUp, staticVariants } from "@/lib/motion";

type FilterOption = "all" | CaseStudyCategory;

const FILTERS: { value: FilterOption; label: string }[] = [
  { value: "all", label: "All work" },
  { value: "brand", label: "Brand" },
  { value: "digital", label: "Digital" },
  { value: "motion", label: "Motion" },
];

interface WorkGridProps {
  /** Preselect a filter on mount. Use with `hideFilters` on category routes. */
  initialFilter?: FilterOption;
  /** Hide the filter pill row. Used on `/work/category/[category]/` pages. */
  hideFilters?: boolean;
}

export function WorkGrid({
  initialFilter = "all",
  hideFilters = false,
}: WorkGridProps = {}) {
  const [active, setActive] = useState<FilterOption>(initialFilter);
  const shouldReduceMotion = useReducedMotion();

  const filtered =
    active === "all"
      ? CASE_STUDIES
      : CASE_STUDIES.filter((s) => s.category === active);

  return (
    <div>
      {/* Filter tabs */}
      {hideFilters ? null : (
        <div
          className="flex flex-wrap gap-2 mb-12"
          role="group"
          aria-label="Filter case studies by category"
        >
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setActive(f.value)}
              aria-pressed={active === f.value}
              className={cn(
                "px-4 py-2 rounded-full text-[length:var(--fs-sm)] font-medium transition-all duration-200",
                "border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)]",
                active === f.value
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)] shadow-[0_0_12px_var(--accent-glow)]"
                  : "bg-transparent text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {/* Grid */}
      <AnimatePresence mode="popLayout">
        <motion.div
          layout={!shouldReduceMotion}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
          role="list"
          aria-label={`Case studies: ${active === "all" ? "all categories" : active}`}
          aria-live="polite"
          aria-atomic="false"
        >
          {filtered.map((study) => (
            <motion.div
              key={study.slug}
              layout={!shouldReduceMotion}
              variants={shouldReduceMotion ? staticVariants : fadeUp}
              initial="hidden"
              animate="visible"
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
              role="listitem"
            >
              <CaseStudyCard study={study} />
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      {filtered.length === 0 && (
        <p className="text-center text-[var(--text-secondary)] py-16">
          No projects in this category yet.
        </p>
      )}
    </div>
  );
}
