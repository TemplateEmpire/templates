"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search, LayoutDashboard, Globe2, Calculator, Zap, FileText, Settings,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useFocusTrap } from "@/hooks/use-focus-trap";

interface CommandItem {
  id: string;
  label: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  group: string;
}

const COMMANDS: CommandItem[] = [
  { id: "overview",      label: "Overview",      description: "Emissions summary and carbon KPIs",           href: "/dashboard/",                    icon: LayoutDashboard, group: "Dashboard" },
  { id: "supply-chain",  label: "Supply Chain",  description: "Scope 3 supplier emissions and logistics",    href: "/dashboard/supply-chain/",       icon: Globe2,          group: "Dashboard" },
  { id: "calculator",    label: "Calculator",    description: "Carbon footprint estimation wizard",           href: "/dashboard/calculator/",         icon: Calculator,      group: "Dashboard" },
  { id: "energy-flow",   label: "Energy Flow",   description: "Renewable vs fossil energy Sankey diagram",   href: "/dashboard/energy-flow/",        icon: Zap,             group: "Dashboard" },
  { id: "reports",       label: "Reports",       description: "Downloadable ESG and compliance reports",     href: "/dashboard/reports/",            icon: FileText,        group: "Dashboard" },
  { id: "settings",      label: "Settings",      description: "Account, notifications and integrations",     href: "/dashboard/settings/",           icon: Settings,        group: "Account" },
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open);

  // Memoised filter — recomputes only when `query` changes. Lowercase the query
  // once per render instead of per comparison.
  const filtered = useMemo(() => {
    if (!query) return COMMANDS;
    const q = query.toLowerCase();
    return COMMANDS.filter(
      (c) => c.label.toLowerCase().includes(q) || c.description.toLowerCase().includes(q),
    );
  }, [query]);

  // Memoised grouping — O(N+M) hash-map pass, only rebuilt when `filtered`
  // identity changes (i.e. when `query` actually produced a different list).
  const groups = useMemo(() => {
    return filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
      if (!acc[item.group]) acc[item.group] = [];
      acc[item.group]!.push(item);
      return acc;
    }, {});
  }, [filtered]);

  const handleSelect = useCallback(
    (href: string) => {
      router.push(href);
      onClose();
      setQuery("");
      setActiveIndex(0);
    },
    [router, onClose],
  );

  // Clamp the highlighted index to the current filtered length so a shrinking
  // list never leaves activeIndex dangling past the end. Derived — avoids a
  // reset effect that would trip the Next 16 react-hooks compiler lints.
  const clampedActive = filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") { onClose(); return; }
      if (filtered.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => ((i + 1) % filtered.length + filtered.length) % filtered.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => ((i - 1) % filtered.length + filtered.length) % filtered.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = filtered[clampedActive] ?? filtered[0];
        if (item) handleSelect(item.href);
      } else if (e.key === "Home") {
        e.preventDefault();
        setActiveIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        setActiveIndex(filtered.length - 1);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, filtered, clampedActive, handleSelect]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[500] bg-background/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ scale: 0.97, y: -10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.97, y: -10 }}
            transition={{ type: "spring", stiffness: 500, damping: 30, mass: 0.8 }}
            className="fixed left-1/2 top-[20%] z-[501] w-full max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-card shadow-xl"
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              {/* WCAG 2.2 SC 4.1.2 Name, Role, Value — explicit combobox/listbox
                  wiring so screen-reader users get arrow-key position announcements
                  via aria-activedescendant. */}
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                role="combobox"
                aria-label="Search pages and actions"
                aria-expanded={true}
                aria-controls="cmd-listbox"
                aria-autocomplete="list"
                aria-activedescendant={
                  filtered[clampedActive] ? `cmd-item-${filtered[clampedActive].id}` : undefined
                }
                placeholder="Search pages and actions..."
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-1 rounded-sm"
              />
              <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">ESC</kbd>
            </div>
            <div id="cmd-listbox" className="max-h-[380px] overflow-y-auto p-2" role="listbox" aria-label="Results">
              {filtered.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">No results for &ldquo;{query}&rdquo;</p>
              ) : (
                Object.entries(groups).map(([group, items]) => (
                  <div key={group}>
                    <p className="px-2 py-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{group}</p>
                    {items.map((item) => {
                      const globalIndex = filtered.indexOf(item);
                      const isActive = globalIndex === clampedActive;
                      return (
                        <button
                          key={item.id}
                          id={`cmd-item-${item.id}`}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onClick={() => handleSelect(item.href)}
                          onMouseEnter={() => setActiveIndex(globalIndex)}
                          className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors ${
                            isActive
                              ? "bg-muted text-foreground"
                              : "text-foreground/80 hover:bg-muted hover:text-foreground"
                          }`}
                        >
                          <item.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                          <div className="text-left">
                            <div className="font-medium">{item.label}</div>
                            <div className="text-xs text-muted-foreground">{item.description}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
            <div className="flex items-center gap-4 border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
              <span><kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">↵</kbd> open</span>
              <span><kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">ESC</kbd> close</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
