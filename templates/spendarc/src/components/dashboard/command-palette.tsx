"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard, ArrowUpDown, CreditCard, CheckCircle,
  FileText, BarChart3, Settings, Search,
} from "lucide-react";
import { useFocusTrap } from "@/hooks/use-focus-trap";

const COMMANDS = [
  { label: "Overview", href: "/dashboard/", icon: LayoutDashboard, group: "Navigation" },
  { label: "Ledger", href: "/dashboard/ledger/", icon: ArrowUpDown, group: "Navigation" },
  { label: "Cards", href: "/dashboard/cards/", icon: CreditCard, group: "Navigation" },
  { label: "Expenses", href: "/dashboard/expenses/", icon: CheckCircle, group: "Navigation" },
  { label: "Invoices", href: "/dashboard/invoices/", icon: FileText, group: "Navigation" },
  { label: "Analytics", href: "/dashboard/analytics/", icon: BarChart3, group: "Navigation" },
  { label: "Settings", href: "/dashboard/settings/", icon: Settings, group: "Account" },
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open);
  const router = useRouter();

  const filtered = query
    ? COMMANDS.filter(c => c.label.toLowerCase().includes(query.toLowerCase()))
    : COMMANDS;

  const grouped = filtered.reduce<Record<string, typeof COMMANDS>>((acc, cmd) => {
    (acc[cmd.group] ??= []).push(cmd);
    return acc;
  }, {});

  // Start with an empty search each time the palette opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) { setQuery(""); setActiveIdx(0); }
  }

  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, filtered.length - 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)); }
      else if (e.key === "Enter" && filtered[activeIdx]) { router.push(filtered[activeIdx].href); onClose(); }
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, filtered, activeIdx, router, onClose]);

  let flatIdx = -1;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{}} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            tabIndex={-1}
            initial={false}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.15 }}
            className="fixed left-1/2 top-[20%] z-50 w-full max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input ref={inputRef} value={query} onChange={e => { setQuery(e.target.value); setActiveIdx(0); }}
                placeholder="Search pages..." className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" />
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">ESC</kbd>
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {filtered.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">No results found.</p>
              )}
              {Object.entries(grouped).map(([group, items]) => (
                <div key={group}>
                  <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{group}</p>
                  {items.map(cmd => {
                    flatIdx++;
                    const idx = flatIdx;
                    return (
                      <button key={cmd.href}
                        onClick={() => { router.push(cmd.href); onClose(); }}
                        onMouseEnter={() => setActiveIdx(idx)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                          activeIdx === idx ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
                        }`}>
                        <cmd.icon className="h-4 w-4 shrink-0" />
                        {cmd.label}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
