"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Search, Menu, X } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DocsSidebar } from "./_components/docs-sidebar";
import { DocsContent } from "./_components/docs-content";
import { DOC_SECTIONS } from "./_components/docs-data";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

const VALID_SLUGS = new Set<string>(DOC_SECTIONS.flatMap((s) => s.articles.map((a) => a.slug)));

export default function DocsPage() {
  const [activeSlug, setActiveSlug] = useState("quickstart");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const trimmedQuery = useMemo(() => query.trim().toLowerCase(), [query]);

  /* Sync active article with URL hash so docs pages are deep-linkable,
     shareable, and work with browser back/forward navigation. */
  useEffect(() => {
    const readHash = () => {
      const slug = window.location.hash.slice(1);
      if (slug && VALID_SLUGS.has(slug)) setActiveSlug(slug);
    };
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  function selectSlug(slug: string) {
    setActiveSlug(slug);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${slug}`);
    }
  }

  /* Mobile drawer — shared focus trap + Escape + focus-return on close. */
  const mobileDrawerRef = useRef<HTMLElement>(null);
  const mobileBackdropRef = useRef<HTMLDivElement>(null);
  useFocusTrap(mobileDrawerRef, sidebarOpen);
  useInertBackground(mobileDrawerRef, sidebarOpen, [mobileBackdropRef]);
  useEffect(() => {
    if (!sidebarOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        setSidebarOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  return (
    <>
      <SiteHeader />

      <main id="main-content" className="relative">
        {/* Top bar — search + mobile toggle */}
        <div className="border-b border-[var(--border-primary)] bg-[var(--bg-base)]">
          <div className="mx-auto flex max-w-[90rem] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] text-[var(--text-secondary)] lg:hidden"
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
              aria-expanded={sidebarOpen}
              aria-controls="docs-mobile-nav"
            >
              {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div className="relative flex-1 max-w-md">
              <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
              <input
                type="search"
                placeholder="Filter docs..."
                aria-label="Filter documentation sidebar"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-accent)]"
              />
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[90rem] lg:flex">
          {/* Sidebar — desktop */}
          <aside
            data-lenis-prevent
            className="hidden w-72 shrink-0 self-start sticky top-[4rem] max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-r border-[var(--border-primary)] px-4 py-6 lg:block"
          >
            <DocsSidebar activeSlug={activeSlug} onSelect={selectSlug} query={trimmedQuery} />
          </aside>

          {/* Sidebar — mobile overlay */}
          {sidebarOpen && (
            <>
              <div
                ref={mobileBackdropRef}
                className="fixed inset-0 z-40 bg-[var(--bg-deep)]/80 lg:hidden"
                onClick={() => setSidebarOpen(false)}
                aria-hidden="true"
              />
              <aside
                ref={mobileDrawerRef}
                id="docs-mobile-nav"
                role="dialog"
                aria-modal="true"
                aria-label="Documentation navigation"
                tabIndex={-1}
                className="fixed bottom-0 top-0 left-0 z-50 w-72 overflow-y-auto border-r border-[var(--border-primary)] bg-[var(--bg-deep)] px-4 py-6 focus:outline-none lg:hidden"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">Navigation</span>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                    aria-label="Close sidebar"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <DocsSidebar
                  activeSlug={activeSlug}
                  onSelect={(slug) => {
                    selectSlug(slug);
                    setSidebarOpen(false);
                  }}
                  query={trimmedQuery}
                />
              </aside>
            </>
          )}

          {/* Main content */}
          <div className="min-w-0 flex-1 px-4 py-10 sm:px-6 lg:px-12 lg:py-12">
            <div className="mx-auto max-w-3xl">
              <DocsContent activeSlug={activeSlug} />
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
