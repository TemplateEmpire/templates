"use client";

import { useState } from "react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { Search, Download, Shield, ChevronDown } from "lucide-react";

/* DEMO_CONTENT */

type AuditAction =
  | "key.created"
  | "key.revoked"
  | "key.rotated"
  | "webhook.created"
  | "webhook.deleted"
  | "webhook.test_sent"
  | "member.invited"
  | "member.removed"
  | "member.role_changed"
  | "settings.updated"
  | "project.created"
  | "billing.plan_upgraded";

interface AuditEntry {
  id: string;
  ts: string;
  actor: string;
  actorEmail: string;
  action: AuditAction;
  target: string;
  ip: string;
  ua: string;
}

const ACTION_COLORS: Partial<Record<string, string>> = {
  "key.revoked": "text-[var(--accent-red)]",
  "member.removed": "text-[var(--accent-red)]",
  "webhook.deleted": "text-[var(--accent-red)]",
  "key.created": "text-[var(--accent-green)]",
  "webhook.created": "text-[var(--accent-green)]",
  "member.invited": "text-[var(--accent-green)]",
  "project.created": "text-[var(--accent-green)]",
  "billing.plan_upgraded": "text-[var(--accent-ember)]",
  "key.rotated": "text-[var(--accent-amber)]",
  "member.role_changed": "text-[var(--accent-violet)]",
};

const LOGS: AuditEntry[] = [
  {
    id: "1",
    ts: "2025-03-05 03:12:01",
    actor: "Sarah Whitmore",
    actorEmail: "sarah.whitmore@example.com",
    action: "key.rotated",
    target: "fk_live_****7f3a",
    ip: "104.18.2.1",
    ua: "Chrome/133 macOS",
  },
  {
    id: "2",
    ts: "2025-03-05 02:55:44",
    actor: "Priya Nair",
    actorEmail: "priya.nair@example.com",
    action: "member.invited",
    target: "new@example.com",
    ip: "192.168.1.10",
    ua: "Firefox/122 Win",
  },
  {
    id: "3",
    ts: "2025-03-04 18:31:22",
    actor: "Sarah Whitmore",
    actorEmail: "sarah.whitmore@example.com",
    action: "webhook.created",
    target: "wh_slack_alerts",
    ip: "104.18.2.1",
    ua: "Chrome/133 macOS",
  },
  {
    id: "4",
    ts: "2025-03-04 14:10:05",
    actor: "Marcus Reid",
    actorEmail: "marcus.reid@example.com",
    action: "key.created",
    target: "CI / CD key",
    ip: "10.0.0.1",
    ua: "CLI v2.4.1",
  },
  {
    id: "5",
    ts: "2025-03-03 22:08:49",
    actor: "Priya Nair",
    actorEmail: "priya.nair@example.com",
    action: "settings.updated",
    target: "project.name",
    ip: "192.168.1.10",
    ua: "Firefox/122 Win",
  },
  {
    id: "6",
    ts: "2025-03-03 11:22:17",
    actor: "Sarah Whitmore",
    actorEmail: "sarah.whitmore@example.com",
    action: "billing.plan_upgraded",
    target: "Free -> Pro",
    ip: "104.18.2.1",
    ua: "Chrome/133 macOS",
  },
  {
    id: "7",
    ts: "2025-03-02 09:44:03",
    actor: "Sarah Whitmore",
    actorEmail: "sarah.whitmore@example.com",
    action: "key.revoked",
    target: "fk_old_****1b2c",
    ip: "104.18.2.1",
    ua: "Chrome/133 macOS",
  },
  {
    id: "8",
    ts: "2025-03-01 16:55:30",
    actor: "Priya Nair",
    actorEmail: "priya.nair@example.com",
    action: "member.role_changed",
    target: "Marcus Reid -> Dev",
    ip: "192.168.1.10",
    ua: "Firefox/122 Win",
  },
  {
    id: "9",
    ts: "2025-02-28 08:30:12",
    actor: "Sarah Whitmore",
    actorEmail: "sarah.whitmore@example.com",
    action: "webhook.test_sent",
    target: "wh_slack_alerts",
    ip: "104.18.2.1",
    ua: "Chrome/133 macOS",
  },
  {
    id: "10",
    ts: "2025-02-27 10:00:00",
    actor: "Sarah Whitmore",
    actorEmail: "sarah.whitmore@example.com",
    action: "project.created",
    target: "my-project",
    ip: "104.18.2.1",
    ua: "Chrome/133 macOS",
  },
];

const AVATARS: Record<string, string> = {
  "Sarah Whitmore": "SW",
  "Priya Nair": "PN",
  "Marcus Reid": "MR",
};

const AVATAR_COLORS: Record<string, string> = {
  "Sarah Whitmore": "bg-[var(--brand-accent)] text-[var(--bg-deep)]",
  "Priya Nair": "bg-[var(--accent-violet)] text-[var(--bg-deep)]",
  "Marcus Reid": "bg-[var(--accent-green)] text-[var(--bg-deep)]",
};

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, headers: string[], rows: string[][]): void {
  const csv = [headers.map(csvCell).join(","), ...rows.map((row) => row.map(csvCell).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}

export default function AuditPage() {
  const [search, setSearch] = useState("");
  const [actor, setActor] = useState("all");
  const [exportMessage, setExportMessage] = useState("");

  const actors = Array.from(new Set(LOGS.map((l) => l.actor)));

  const filtered = LOGS.filter((l) => {
    const matchSearch =
      search === "" ||
      l.action.includes(search.toLowerCase()) ||
      l.target.toLowerCase().includes(search.toLowerCase()) ||
      l.actor.toLowerCase().includes(search.toLowerCase());
    const matchActor = actor === "all" || l.actor === actor;
    return matchSearch && matchActor;
  });

  function exportAuditLog(): void {
    downloadCsv(
      "forge-audit-log.csv",
      ["Timestamp", "Actor", "Actor Email", "Action", "Target", "IP", "User Agent"],
      filtered.map((entry) => [entry.ts, entry.actor, entry.actorEmail, entry.action, entry.target, entry.ip, entry.ua]),
    );
    setExportMessage(`${filtered.length} audit entries exported.`);
  }

  return (
    <MotionDiv variants={smoothStagger} initial="hidden" animate="visible" className="space-y-4">
      {/* Header */}
      <MotionDiv variants={smoothFadeUp} className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold text-[var(--text-primary)]">
            <Shield className="h-5 w-5 text-[var(--brand-accent)]" />
            Audit Log
          </h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">
            Immutable record of all actions taken in this project, ready for SOC 2 Type II evidence reviews.
          </p>
        </div>
        <button
          type="button"
          onClick={exportAuditLog}
          className="inline-flex min-h-[2rem] items-center gap-1.5 rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
        >
          <Download className="h-3.5 w-3.5" />
          Export
        </button>
      </MotionDiv>

      {exportMessage && (
        <MotionDiv
          variants={smoothFadeUp}
          role="status"
          aria-live="polite"
          className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-secondary)]"
        >
          {exportMessage}
        </MotionDiv>
      )}

      {/* Filters */}
      <MotionDiv variants={smoothFadeUp} className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search aria-hidden="true" className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            placeholder="Search actions..."
            aria-label="Search audit log"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
          />
        </div>
        <div className="relative">
          <select
            value={actor}
            aria-label="Filter by member"
            onChange={(e) => setActor(e.target.value)}
            className="appearance-none rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] py-1.5 pl-3 pr-7 text-xs text-[var(--text-secondary)] focus:outline-none focus-visible:border-[var(--brand-accent)] focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
          >
            <option value="all">All members</option>
            {actors.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--text-tertiary)]"
          />
        </div>
        <span className="ml-auto text-xs text-[var(--text-tertiary)]">{filtered.length} entries</span>
      </MotionDiv>

      {/* Table */}
      <MotionDiv variants={smoothFadeUp} className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)]">
        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-primary)]">
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Time</th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Actor</th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Action</th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Target</th>
                <th className="hidden px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)] lg:table-cell">IP</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry) => (
                <tr
                  key={entry.id}
                  className="border-b border-[var(--border-primary)] transition-colors hover:bg-[var(--hover-bg)] last:border-0"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[var(--text-tertiary)]">
                    {entry.ts.split(" ")[0]}
                    <br />
                    <span className="text-[var(--text-tertiary)]">{entry.ts.split(" ")[1]}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${AVATAR_COLORS[entry.actor] ?? "bg-[var(--bg-elevated)] text-[var(--text-tertiary)]"}`}
                      >
                        {AVATARS[entry.actor] ?? "?"}
                      </div>
                      <span className="text-xs text-[var(--text-secondary)]">{entry.actor}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-mono text-xs ${ACTION_COLORS[entry.action] ?? "text-[var(--text-secondary)]"}`}>
                      {entry.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--text-tertiary)]">{entry.target}</td>
                  <td className="hidden px-4 py-3 font-mono text-xs text-[var(--text-tertiary)] lg:table-cell">{entry.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-[var(--text-tertiary)]">No entries match your filters.</div>
          )}
        </div>
        {/* Mobile cards */}
        <div className="md:hidden">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--text-tertiary)]">No entries match your filters.</div>
          ) : (
            filtered.map((entry) => (
              <div key={entry.id} className="border-b border-[var(--border-primary)] last:border-0 px-4 py-3 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <span className={`font-mono text-xs ${ACTION_COLORS[entry.action] ?? "text-[var(--text-secondary)]"}`}>
                    {entry.action}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-tertiary)] shrink-0">{entry.ts.split(" ")[1]}</span>
                </div>
                <p className="font-mono text-xs text-[var(--text-tertiary)] truncate">{entry.target}</p>
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${AVATAR_COLORS[entry.actor] ?? "bg-[var(--bg-elevated)] text-[var(--text-tertiary)]"}`}
                  >
                    {AVATARS[entry.actor] ?? "?"}
                  </div>
                  <span className="text-xs text-[var(--text-tertiary)]">
                    {entry.actor} - {entry.ts.split(" ")[0]}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </MotionDiv>

      <MotionDiv variants={smoothFadeUp} className="text-xs text-[var(--text-tertiary)]">
        Audit logs are retained for 90 days on Pro. Enterprise workspaces can extend retention to seven years.
      </MotionDiv>
    </MotionDiv>
  );
}
