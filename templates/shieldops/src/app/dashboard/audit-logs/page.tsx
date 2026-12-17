"use client";

import { ScrollText, Search, Filter, Download, ChevronRight, User, Shield, Settings, AlertTriangle } from "lucide-react";
import { useState, Fragment } from "react";
import { LOGS, type AuditEntry, type LogAction } from "./audit-logs-data";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

const ACTION_BADGE: Record<LogAction, string> = {
  AUTH:   "badge-safe",
  CONFIG: "badge-low",
  THREAT: "badge-critical",
  ADMIN:  "badge-medium",
  DATA:   "badge-high",
};
const ACTION_ICON: Record<LogAction, React.ElementType> = {
  AUTH:   User,
  CONFIG: Settings,
  THREAT: AlertTriangle,
  ADMIN:  Shield,
  DATA:   ScrollText,
};

type AuditOutcome = AuditEntry["outcome"];

const OUTCOME_STYLE = {
  success: "text-safe",
  failure: "rounded bg-critical px-1 py-0.5 font-semibold text-[var(--critical-foreground)]",
  warning: "text-warning",
} satisfies Record<AuditOutcome, string>;

export default function AuditLogsPage() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<LogAction | "ALL">("ALL");

  const visible = LOGS.filter((l) => {
    const matchFilter  = filter === "ALL" || l.action === filter;
    const matchSearch  = !search || [l.user, l.resource, l.detail, l.id].some((s) => s.toLowerCase().includes(search.toLowerCase()));
    return matchFilter && matchSearch;
  });

  return (
    <div className="p-3 sm:p-6 space-y-5 min-w-0">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg sm:text-xl font-bold flex items-center gap-2">
          <ScrollText className="h-5 w-5 text-info shrink-0" />
          Audit Logs
        </h1>
        <button type="button" className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-2 transition-colors shrink-0">
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Export CSV</span>
          <span className="sr-only sm:hidden">Export CSV</span>
        </button>
      </div>
      <p className="text-xs text-muted-foreground -mt-3">Immutable trail · 365-day retention</p>

      {/* Search + filters */}
      <div className="space-y-2">
        <div className="relative">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            aria-label="Search audit logs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search logs..."
            className="w-full rounded-lg border border-border bg-surface-1 pl-8 pr-3 py-1.5 text-sm focus-visible:border-info/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-info/20 transition-colors"
          />
        </div>
        <div className="flex items-center gap-1 overflow-x-auto">
          <Filter className="h-3 w-3 text-muted-foreground shrink-0 mr-0.5" />
          {(["ALL","AUTH","CONFIG","THREAT","ADMIN","DATA"] as const).map((a) => (
            <button key={a} onClick={() => setFilter(a)}
              aria-pressed={filter === a}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)] ${filter === a ? "bg-surface-3 text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* Log table — desktop */}
      <div className="rounded-xl border border-border bg-surface-1 overflow-hidden hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left px-5 py-3 font-medium w-8" />
                <th className="text-left px-5 py-3 font-medium">Time</th>
                <th className="text-left px-5 py-3 font-medium">User</th>
                <th className="text-left px-5 py-3 font-medium">Action</th>
                <th className="text-left px-5 py-3 font-medium">Resource</th>
                <th className="text-left px-5 py-3 font-medium">Outcome</th>
                <th className="text-left px-5 py-3 font-medium">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((log) => {
                const Icon = ACTION_ICON[log.action];
                const isOpen = expanded === log.id;
                const toggle = () => setExpanded(isOpen ? null : log.id);
                return (
                  <Fragment key={log.id}>
                    <tr className="hover:bg-surface-2/40 transition-colors">
                      <td className="px-5 py-3 text-muted-foreground">
                        <button
                          type="button"
                          onClick={toggle}
                          aria-expanded={isOpen}
                          aria-controls={`audit-${log.id}-detail`}
                          aria-label={`${isOpen ? "Collapse" : "Expand"} log ${log.id}`}
                          className="inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info/40 transition-colors"
                        >
                          <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-90" : ""}`} aria-hidden="true" />
                        </button>
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-muted-foreground whitespace-nowrap">{log.time}</td>
                      <td className="px-5 py-3 text-xs text-foreground/80 whitespace-nowrap">{log.user}</td>
                      <td className="px-5 py-3">
                        <span className={`${ACTION_BADGE[log.action]} inline-flex items-center gap-1.5 text-[10px] rounded px-1.5 py-0.5 font-mono font-semibold`}>
                          <Icon className="h-3 w-3" aria-hidden="true" />{log.action}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-foreground/70 max-w-[200px] truncate">{log.resource}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-mono capitalize ${OUTCOME_STYLE[log.outcome]}`}>{log.outcome}</span>
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{log.ip}</td>
                    </tr>
                    {isOpen && (
                      <tr id={`audit-${log.id}-detail`} className="bg-surface-2/30">
                        <td colSpan={7} className="px-5 py-4">
                          <div className="text-xs text-muted-foreground mb-2">{log.detail}</div>
                          {log.diff && (
                            <div className="grid grid-cols-2 gap-3 mt-3">
                              <div>
                                <div className="text-[10px] uppercase tracking-wider text-critical mb-1">Before</div>
                                <pre className="font-mono text-xs bg-surface-3 rounded-lg p-3 text-critical overflow-x-auto">{log.diff.before}</pre>
                              </div>
                              <div>
                                <div className="text-[10px] uppercase tracking-wider text-safe mb-1">After</div>
                                <pre className="font-mono text-xs bg-surface-3 rounded-lg p-3 text-safe overflow-x-auto">{log.diff.after}</pre>
                              </div>
                            </div>
                          )}
                          <div className="mt-3 font-mono text-[10px] text-muted-foreground">Log ID: {log.id} · Immutable · SHA256 verified</div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log cards — mobile */}
      <div className="rounded-xl border border-border bg-surface-1 overflow-hidden md:hidden divide-y divide-border">
        {visible.map((log) => {
          const Icon = ACTION_ICON[log.action];
          const isOpen = expanded === log.id;
          return (
            <div key={log.id}>
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : log.id)}
                aria-expanded={isOpen}
                aria-controls={`audit-m-${log.id}-detail`}
                className="w-full text-left px-2.5 py-2 hover:bg-surface-2/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-accent)] focus-visible:bg-surface-2/60 transition-colors space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className={`${ACTION_BADGE[log.action]} inline-flex items-center gap-1 text-[9px] rounded px-1 py-px font-mono font-semibold`}>
                    <Icon className="h-2.5 w-2.5" aria-hidden="true" />{log.action}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-mono capitalize ${OUTCOME_STYLE[log.outcome]}`}>{log.outcome}</span>
                    <span className="text-[10px] font-mono text-muted-foreground">{log.time}</span>
                  </div>
                </div>
                <div className="text-[12px] text-foreground/80 truncate">{log.resource}</div>
                <div className="text-[10px] text-muted-foreground truncate">{log.user}</div>
              </button>
              {isOpen && (
                <div id={`audit-m-${log.id}-detail`} className="bg-surface-2/30 px-2.5 py-2 border-t border-border space-y-1.5">
                  <div className="text-[11px] text-muted-foreground">{log.detail}</div>
                  {log.diff && (
                    <div className="space-y-1.5">
                      <div>
                        <div className="text-[9px] uppercase tracking-wider text-critical mb-0.5">Before</div>
                        <pre className="font-mono text-[10px] bg-surface-3 rounded p-1.5 text-critical whitespace-pre-wrap break-all">{log.diff.before}</pre>
                      </div>
                      <div>
                        <div className="text-[9px] uppercase tracking-wider text-safe mb-0.5">After</div>
                        <pre className="font-mono text-[10px] bg-surface-3 rounded p-1.5 text-safe whitespace-pre-wrap break-all">{log.diff.after}</pre>
                      </div>
                    </div>
                  )}
                  <div className="font-mono text-[9px] text-muted-foreground">{log.id} · SHA256</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

