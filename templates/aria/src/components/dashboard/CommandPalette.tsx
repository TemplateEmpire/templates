"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import type { KeyboardEvent, RefObject } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { NAV_ITEMS, NAV_CATEGORIES, type NavItem } from "@/app/dashboard/_config/nav";
import { useFocusTrap } from "@/hooks/use-focus-trap";

type Page = NavItem;
type GroupedPages = Array<{ category: string; pages: Page[] }>;

const PAGES: Page[] = NAV_ITEMS;

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open);

  const filtered = query.trim()
    ? PAGES.filter(
        (p) =>
          p.label.toLowerCase().includes(query.toLowerCase()) ||
          p.description.toLowerCase().includes(query.toLowerCase()) ||
          p.category.toLowerCase().includes(query.toLowerCase()),
      )
    : PAGES;

  const navigate = useCallback(
    (href: string) => {
      router.push(href);
      onClose();
    },
    [router, onClose],
  );

  useEffect(() => {
    if (!open) return;
    const handler = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  /* Reset query when closed. setState in effect is intentional: clearing local UI state
     when parent hides the palette is synchronization with external state, not a cascade. */
  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  const grouped = useMemo(() => {
    const groups: Record<string, Page[]> = {};
    for (const page of filtered) {
      (groups[page.category] ??= []).push(page);
    }
    return NAV_CATEGORIES.map((cat) => ({
      category: cat,
      pages: groups[cat] || [],
    })).filter((g) => g.pages.length > 0);
  }, [filtered]);

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      navigate(filtered[activeIndex]!.href);
    }
  };

  const activeDescendant = filtered[activeIndex]
    ? `cmd-opt-${filtered[activeIndex].href}`
    : filtered.length === 0
      ? "cmd-no-results"
      : undefined;

  return open ? (
    <CommandPaletteDialog
      activeDescendant={activeDescendant}
      activeIndex={activeIndex}
      filtered={filtered}
      grouped={grouped}
      inputRef={inputRef}
      onClose={onClose}
      onInputKeyDown={handleInputKeyDown}
      onNavigate={navigate}
      onQueryChange={(nextQuery) => {
        setQuery(nextQuery);
        setActiveIndex(0);
      }}
      onSetActiveIndex={setActiveIndex}
      open={open}
      panelRef={panelRef}
      query={query}
    />
  ) : null;
}

type CommandPaletteDialogProps = {
  activeDescendant: string | undefined;
  activeIndex: number;
  filtered: Page[];
  grouped: GroupedPages;
  inputRef: RefObject<HTMLInputElement | null>;
  onClose: () => void;
  onInputKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onNavigate: (href: string) => void;
  onQueryChange: (query: string) => void;
  onSetActiveIndex: (index: number) => void;
  open: boolean;
  panelRef: RefObject<HTMLDivElement | null>;
  query: string;
};

function CommandPaletteDialog({
  activeDescendant,
  activeIndex,
  filtered,
  grouped,
  inputRef,
  onClose,
  onInputKeyDown,
  onNavigate,
  onQueryChange,
  onSetActiveIndex,
  open,
  panelRef,
  query,
}: CommandPaletteDialogProps) {
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[15vh]">
      {/* Blurred backdrop: presentational click-to-close affordance. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className="fixed inset-0 cursor-default bg-(--overlay-bg) backdrop-blur-md"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        tabIndex={-1}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-(--glass-10) bg-(--bg-surface) shadow-2xl"
      >
        <CommandPaletteSearch
          activeDescendant={activeDescendant}
          inputRef={inputRef}
          onClose={onClose}
          onInputKeyDown={onInputKeyDown}
          onQueryChange={onQueryChange}
          open={open}
          query={query}
        />
        <CommandPaletteResults
          activeIndex={activeIndex}
          filtered={filtered}
          grouped={grouped}
          onNavigate={onNavigate}
          onSetActiveIndex={onSetActiveIndex}
          query={query}
        />
        <CommandPaletteHints />
      </div>
    </div>
  );
}

type CommandPaletteSearchProps = {
  activeDescendant: string | undefined;
  inputRef: RefObject<HTMLInputElement | null>;
  onClose: () => void;
  onInputKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onQueryChange: (query: string) => void;
  open: boolean;
  query: string;
};

function CommandPaletteSearch({
  activeDescendant,
  inputRef,
  onClose,
  onInputKeyDown,
  onQueryChange,
  open,
  query,
}: CommandPaletteSearchProps) {
  return (
    <div className="flex items-center gap-3 border-b border-(--glass-5) px-4">
      <Search className="h-4 w-4 shrink-0 text-(--text-tertiary)" />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        onKeyDown={onInputKeyDown}
        placeholder="Search pages..."
        aria-label="Search"
        role="combobox"
        aria-expanded={open}
        aria-controls="cmd-palette-listbox"
        aria-activedescendant={activeDescendant}
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus
        className="flex-1 bg-transparent py-4 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)] focus-visible:rounded-sm"
      />
      <button
        type="button"
        onClick={onClose}
        aria-label="Close command palette"
        className="inline-flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 items-center justify-center rounded-md p-1 text-(--text-tertiary) hover:text-(--text-secondary) hover:bg-(--glass-5)"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
      <kbd className="shrink-0 rounded bg-(--glass-5) px-1.5 py-0.5 font-mono text-xs text-(--text-tertiary)">
        ESC
      </kbd>
    </div>
  );
}

type CommandPaletteResultsProps = {
  activeIndex: number;
  filtered: Page[];
  grouped: GroupedPages;
  onNavigate: (href: string) => void;
  onSetActiveIndex: (index: number) => void;
  query: string;
};

function CommandPaletteResults({
  activeIndex,
  filtered,
  grouped,
  onNavigate,
  onSetActiveIndex,
  query,
}: CommandPaletteResultsProps) {
  return (
    <div
      id="cmd-palette-listbox"
      role="listbox"
      aria-label="Search results"
      className="max-h-[55vh] overflow-y-auto p-2"
    >
      {filtered.length === 0 ? (
        <div id="cmd-no-results" role="option" aria-disabled="true" aria-selected="false" className="px-3 py-6 text-center text-sm text-(--text-tertiary)">
          No results for &ldquo;{query}&rdquo;
        </div>
      ) : query.trim() ? (
        filtered.map((page, i) => (
          <PageItem
            key={page.href}
            page={page}
            active={i === activeIndex}
            onSelect={() => onNavigate(page.href)}
            onHover={() => onSetActiveIndex(i)}
          />
        ))
      ) : (
        grouped.map((group) => (
          <div key={group.category}>
            <p className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">
              {group.category}
            </p>
            {group.pages.map((page) => {
              const globalIndex = filtered.indexOf(page);
              return (
                <PageItem
                  key={page.href}
                  page={page}
                  active={globalIndex === activeIndex}
                  onSelect={() => onNavigate(page.href)}
                  onHover={() => onSetActiveIndex(globalIndex)}
                />
              );
            })}
          </div>
        ))
      )}
    </div>
  );
}

function CommandPaletteHints() {
  return (
    <div className="flex items-center gap-4 border-t border-(--glass-5) px-4 py-2 text-xs text-(--text-tertiary)">
      <span>
        <kbd className="rounded bg-(--glass-5) px-1 py-0.5 font-mono text-xs">Up/Down</kbd> navigate
      </span>
      <span>
        <kbd className="rounded bg-(--glass-5) px-1 py-0.5 font-mono text-xs">Enter</kbd> open
      </span>
      <span>
        <kbd className="rounded bg-(--glass-5) px-1 py-0.5 font-mono text-xs">ESC</kbd> close
      </span>
    </div>
  );
}

type PageItemProps = {
  page: Page;
  active: boolean;
  onSelect: () => void;
  onHover: () => void;
};

function PageItem({ page, active, onSelect, onHover }: PageItemProps) {
  const Icon = page.icon;
  return (
    <button
      type="button"
      id={`cmd-opt-${page.href}`}
      role="option"
      aria-selected={active}
      onClick={onSelect}
      onMouseEnter={onHover}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
        active ? "bg-(--glass-10)" : "hover:bg-(--glass-5)"
      }`}
    >
      <div
        className={`flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg transition-colors ${
          active ? "bg-(--brand-accent)/20" : "bg-(--bg-elevated)"
        }`}
      >
        <Icon
          className={`h-4 w-4 transition-colors ${active ? "text-(--brand-accent-text)" : "text-(--text-tertiary)"}`}
        />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-(--text-primary)">{page.label}</p>
        <p className="truncate text-xs text-(--text-tertiary)">{page.description}</p>
      </div>
    </button>
  );
}
