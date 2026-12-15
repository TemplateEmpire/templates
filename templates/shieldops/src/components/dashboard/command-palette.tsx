"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search, LayoutDashboard, AlertTriangle, ScrollText,
  CheckSquare, Kanban, Users, Settings, Bug,
  Activity, FileText, Monitor,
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
  { id: "overview",   label: "Overview",     description: "Security posture and live threat metrics", href: "/dashboard/",             icon: LayoutDashboard, group: "Dashboard" },
  { id: "threats",    label: "Threat Feed",  description: "Live IOCs, CVEs and indicators",           href: "/dashboard/threat-feed/", icon: AlertTriangle,   group: "Dashboard" },
  { id: "siem",       label: "SIEM",         description: "Correlated security events and UEBA",      href: "/dashboard/siem/",        icon: Activity,        group: "Dashboard" },
  { id: "playbooks",  label: "Playbooks",    description: "SOAR automation workflows",                href: "/dashboard/playbooks/",   icon: FileText,        group: "Dashboard" },
  { id: "endpoints",  label: "Endpoints",    description: "EDR fleet inventory and isolation",        href: "/dashboard/endpoints/",   icon: Monitor,         group: "Dashboard" },
  { id: "audit",      label: "Audit Logs",   description: "Immutable audit trail and change history", href: "/dashboard/audit-logs/",  icon: ScrollText,      group: "Dashboard" },
  { id: "compliance", label: "Compliance",   description: "SOC 2, ISO 27001, GDPR controls",          href: "/dashboard/compliance/",  icon: CheckSquare,     group: "Dashboard" },
  { id: "triage",     label: "Alert Triage", description: "Prioritise and investigate alerts",         href: "/dashboard/triage/",      icon: Kanban,          group: "Dashboard" },
  { id: "vulns",      label: "Vulnerabilities", description: "CVE inventory and patch status",         href: "/dashboard/vulnerabilities/", icon: Bug,         group: "Dashboard" },
  { id: "access",     label: "Access Mgmt",  description: "Users, roles and permissions",             href: "/dashboard/access/",      icon: Users,           group: "Dashboard" },
  { id: "settings",   label: "Settings",     description: "Account, notifications, integrations",     href: "/dashboard/settings/",    icon: Settings,        group: "Account" },
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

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
    },
    [router, onClose],
  );

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[500] bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ type: "spring", stiffness: 500, damping: 30, mass: 0.8 }}
            className="fixed left-1/2 top-[20%] z-[501] w-full max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/30"
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages and actions..."
                aria-label="Search commands"
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-1 rounded-sm"
              />
              <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">ESC</kbd>
            </div>
            <div className="max-h-[380px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">No results for &ldquo;{query}&rdquo;</p>
              ) : (
                Object.entries(groups).map(([group, items]) => (
                  <div key={group}>
                    <p className="px-2 py-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{group}</p>
                    {items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.href)}
                        className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-accent)]"
                      >
                        <item.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="text-left">
                          <div className="font-medium">{item.label}</div>
                          <div className="text-xs text-muted-foreground">{item.description}</div>
                        </div>
                      </button>
                    ))}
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
