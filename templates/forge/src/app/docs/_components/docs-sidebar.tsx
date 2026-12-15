"use client";

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { DOC_SECTIONS } from "./docs-data";

export function DocsSidebar({
  activeSlug,
  onSelect,
  query = "",
  className,
}: {
  activeSlug: string;
  onSelect: (slug: string) => void;
  query?: string;
  className?: string;
}) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(() => new Set(DOC_SECTIONS.map((s) => s.title)));

  const trimmed = query.trim().toLowerCase();

  const sections = useMemo(() => {
    if (!trimmed) return DOC_SECTIONS.map((s) => ({ ...s, articles: [...s.articles] }));
    return DOC_SECTIONS.map((s) => ({
      ...s,
      articles: s.articles.filter(
        (a) => a.label.toLowerCase().includes(trimmed) || a.slug.toLowerCase().includes(trimmed) || s.title.toLowerCase().includes(trimmed),
      ),
    })).filter((s) => s.articles.length > 0);
  }, [trimmed]);

  function toggleSection(title: string) {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  }

  if (sections.length === 0) {
    return (
      <nav className={cn("space-y-2", className)} aria-label="Documentation">
        <p className="rounded-md border border-dashed border-[var(--border-primary)] px-3 py-4 text-center text-xs text-[var(--text-tertiary)]">
          No docs match <span className="font-medium text-[var(--text-secondary)]">&ldquo;{query}&rdquo;</span>.
        </p>
      </nav>
    );
  }

  return (
    <nav className={cn("space-y-1", className)} aria-label="Documentation">
      {sections.map((section) => {
        const isExpanded = trimmed ? true : expandedSections.has(section.title);

        return (
          <div key={section.title}>
            <button
              type="button"
              onClick={() => toggleSection(section.title)}
              className="flex w-full min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
              aria-expanded={isExpanded}
            >
              <section.icon aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
              <span className="flex-1">{section.title}</span>
              <ChevronRight
                aria-hidden="true"
                className={cn("h-3.5 w-3.5 text-[var(--text-tertiary)] transition-transform duration-200", isExpanded && "rotate-90")}
              />
            </button>

            {isExpanded && (
              <div className="ml-4 border-l border-[var(--border-primary)] pl-3">
                {section.articles.map((article) => {
                  const isActive = article.slug === activeSlug;
                  return (
                    <button
                      type="button"
                      key={article.slug}
                      onClick={() => onSelect(article.slug)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "block w-full min-h-[44px] rounded-md px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
                        isActive
                          ? "bg-[var(--brand-accent)]/10 font-medium text-[var(--brand-accent)]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                      )}
                    >
                      {article.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
