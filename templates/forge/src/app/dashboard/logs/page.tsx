"use client";

import { useState } from "react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { Search, Download, Clock, ChevronDown } from "lucide-react";

/* DEMO_CONTENT */

type Status = "success" | "error" | "warning";
type Method = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

interface LogEntry {
  id: string;
  ts: string;
  type: string;
  status: Status;
  method: Method;
  path: string;
  latency: string;
  ip: string;
}

const METHOD_COLORS: Record<Method, string> = {
  GET: "text-[var(--accent-green)] bg-[var(--accent-green-muted)]",
  POST: "text-[var(--accent-ember)] bg-[var(--accent-ember-muted)]",
  PUT: "text-[var(--accent-amber)] bg-[var(--accent-amber-muted)]",
  PATCH: "text-[var(--accent-violet)] bg-[var(--accent-violet-muted)]",
  DELETE: "text-[var(--accent-red)] bg-[var(--accent-red-muted)]",
};

const STATUS_COLORS: Record<Status, string> = {
  success: "text-[var(--accent-green)]",
  error: "text-[var(--accent-red)]",
  warning: "text-[var(--accent-amber)]",
};

const STATUS_DOT: Record<Status, string> = {
  success: "bg-[var(--accent-green)]",
  error: "bg-[var(--accent-red)]",
  warning: "bg-[var(--accent-amber)]",
};

const LOGS: LogEntry[] = [
  {
    id: "1",
    ts: "2025-03-05 03:14:02",
    type: "api.request",
    status: "success",
    method: "POST",
    path: "/v1/events",
    latency: "22ms",
    ip: "104.18.2.1",
  },
  {
    id: "2",
    ts: "2025-03-05 03:13:58",
    type: "webhook.sent",
    status: "success",
    method: "POST",
    path: "https://hooks.example-service.com/...",
    latency: "180ms",
    ip: "-",
  },
  {
    id: "3",
    ts: "2025-03-05 03:13:51",
    type: "api.request",
    status: "error",
    method: "GET",
    path: "/v1/keys/invalid",
    latency: "8ms",
    ip: "8.8.4.4",
  },
  {
    id: "4",
    ts: "2025-03-05 03:13:44",
    type: "api.request",
    status: "success",
    method: "GET",
    path: "/v1/analytics",
    latency: "61ms",
    ip: "104.18.2.1",
  },
  {
    id: "5",
    ts: "2025-03-05 03:13:38",
    type: "key.rotated",
    status: "warning",
    method: "PUT",
    path: "/v1/keys/fk_live",
    latency: "14ms",
    ip: "192.168.1.2",
  },
  {
    id: "6",
    ts: "2025-03-05 03:13:31",
    type: "webhook.sent",
    status: "success",
    method: "POST",
    path: "https://api.example.com/hook",
    latency: "204ms",
    ip: "-",
  },
  {
    id: "7",
    ts: "2025-03-05 03:13:20",
    type: "api.request",
    status: "success",
    method: "DELETE",
    path: "/v1/keys/fk_ci_old",
    latency: "9ms",
    ip: "104.18.2.1",
  },
  {
    id: "8",
    ts: "2025-03-05 03:13:10",
    type: "api.request",
    status: "success",
    method: "PATCH",
    path: "/v1/webhooks/wh_01",
    latency: "17ms",
    ip: "8.8.8.8",
  },
  {
    id: "9",
    ts: "2025-03-05 03:13:02",
    type: "webhook.failed",
    status: "error",
    method: "POST",
    path: "https://broken.example.com",
    latency: "5001ms",
    ip: "-",
  },
  {
    id: "10",
    ts: "2025-03-05 03:12:55",
    type: "api.request",
    status: "success",
    method: "GET",
    path: "/v1/events?limit=50",
    latency: "33ms",
    ip: "104.18.2.1",
  },
  {
    id: "11",
    ts: "2025-03-05 03:12:48",
    type: "api.request",
    status: "success",
    method: "POST",
    path: "/v1/events",
    latency: "19ms",
    ip: "104.18.2.1",
  },
  {
    id: "12",
    ts: "2025-03-05 03:12:40",
    type: "api.request",
    status: "success",
    method: "GET",
    path: "/v1/keys",
    latency: "11ms",
    ip: "10.0.0.5",
  },
];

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

export default function LogsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");
  const [timeRange, setTimeRange] = useState("1h");
  const [exportMessage, setExportMessage] = useState("");

  const filtered = LOGS.filter((l) => {
    const matchesSearch =
      search === "" || l.path.toLowerCase().includes(search.toLowerCase()) || l.type.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  function exportLogs(): void {
    downloadCsv(
      `forge-logs-${timeRange}.csv`,
      ["Timestamp", "Type", "Status", "Method", "Path", "Latency", "IP"],
      filtered.map((log) => [log.ts, log.type, log.status, log.method, log.path, log.latency, log.ip]),
    );
    setExportMessage(`${filtered.length} log events exported.`);
  }

  return (
    <MotionDiv variants={smoothStagger} initial="hidden" animate="visible" className="space-y-4">
      {/* Header */}
      <MotionDiv variants={smoothFadeUp} className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">Logs</h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">Real-time event stream for your project.</p>
        </div>
        <button
          type="button"
          onClick={exportLogs}
          className="inline-flex min-h-[2rem] items-center gap-1.5 rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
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
        {/* Search */}
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search aria-hidden="true" className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            placeholder="Search path or type..."
            aria-label="Search logs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
          />
        </div>

        {/* Status filter */}
        <div className="flex rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] text-xs">
          {(["all", "success", "error", "warning"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={statusFilter === s}
              onClick={() => setStatusFilter(s)}
              className={`min-h-[2rem] px-3 py-1.5 capitalize transition-colors first:rounded-l-md last:rounded-r-md focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-accent)] ${
                statusFilter === s
                  ? "bg-[var(--brand-accent)] text-[var(--bg-deep)] font-medium"
                  : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Time range */}
        <div className="relative">
          <select
            value={timeRange}
            aria-label="Time range"
            onChange={(e) => setTimeRange(e.target.value)}
            className="appearance-none rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] py-1.5 pl-3 pr-7 text-xs text-[var(--text-secondary)] focus:outline-none focus-visible:border-[var(--brand-accent)] focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
          >
            {["15m", "1h", "6h", "24h", "7d"].map((t) => (
              <option key={t} value={t}>
                Last {t}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--text-tertiary)]"
          />
        </div>

        <span className="ml-auto text-xs text-[var(--text-tertiary)]" aria-live="polite">
          {filtered.length} events - last {timeRange}
        </span>
      </MotionDiv>

      {/* Log table */}
      <MotionDiv variants={smoothFadeUp} className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)]">
        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-primary)]">
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Timestamp</th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Type</th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Method</th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Path</th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Latency</th>
                <th className="hidden px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)] lg:table-cell">IP</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => (
                <tr
                  key={log.id}
                  className="group border-b border-[var(--border-primary)] transition-colors hover:bg-[var(--hover-bg)] last:border-0"
                >
                  <td className="px-4 py-2.5">
                    <span className="flex items-center gap-1.5 font-mono text-xs text-[var(--text-tertiary)]">
                      <Clock className="h-3 w-3 shrink-0" />
                      {log.ts.split(" ")[1]}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="flex items-center gap-1.5">
                      <span className="sr-only">
                        {log.status === "success" ? "Success: " : log.status === "error" ? "Error: " : "Warning: "}
                      </span>
                      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[log.status]}`} />
                      <span className={`font-mono text-xs ${STATUS_COLORS[log.status]}`}>{log.type}</span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${METHOD_COLORS[log.method]}`}>
                      {log.method}
                    </span>
                  </td>
                  <td className="max-w-[240px] truncate px-4 py-2.5 font-mono text-xs text-[var(--text-secondary)]">{log.path}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`font-mono text-xs ${parseFloat(log.latency) > 1000 ? "text-[var(--status-error)]" : parseFloat(log.latency) > 200 ? "text-[var(--status-warning)]" : "text-[var(--text-tertiary)]"}`}
                    >
                      <span className="sr-only">
                        {parseFloat(log.latency) > 1000
                          ? "High latency: "
                          : parseFloat(log.latency) > 200
                            ? "Elevated latency: "
                            : "Latency: "}
                      </span>
                      {log.latency}
                    </span>
                  </td>
                  <td className="hidden px-4 py-2.5 font-mono text-xs text-[var(--text-tertiary)] lg:table-cell">{log.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-[var(--text-tertiary)]">No logs match your filters.</div>
          )}
        </div>
        {/* Mobile cards */}
        <div className="md:hidden">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--text-tertiary)]">No logs match your filters.</div>
          ) : (
            filtered.map((log) => (
              <div key={log.id} className="border-b border-[var(--border-primary)] last:border-0 px-4 py-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium shrink-0 ${METHOD_COLORS[log.method]}`}>
                      {log.method}
                    </span>
                    <span className="font-mono text-xs text-[var(--text-secondary)] truncate">{log.path}</span>
                  </div>
                  <span
                    className={`font-mono text-xs shrink-0 ${parseFloat(log.latency) > 1000 ? "text-[var(--status-error)]" : parseFloat(log.latency) > 200 ? "text-[var(--status-warning)]" : "text-[var(--text-tertiary)]"}`}
                  >
                    {log.latency}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${STATUS_DOT[log.status]}`} />
                  <span className={`font-mono text-xs ${STATUS_COLORS[log.status]}`}>{log.type}</span>
                  <span className="ml-auto font-mono text-[10px] text-[var(--text-tertiary)]">{log.ts.split(" ")[1]}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </MotionDiv>
    </MotionDiv>
  );
}
