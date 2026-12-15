"use client";

import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { Bug, AlertTriangle, Filter, Download } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

/* ── CVE Data ──────────────────────────────────────────────────────── */

type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

interface CVE {
  id: string;
  title: string;
  cvss: number;
  epss: number;
  severity: Severity;
  exploitedInWild: boolean;
  affectedAssets: number;
  patchStatus: "patched" | "pending" | "unavailable";
  vendor: string;
  published: string;
}

const CVES: CVE[] = [
  { id: "CVE-DEMO-0001", title: "Desktop security bypass: remote code execution",          cvss: 9.8, epss: 0.94, severity: "CRITICAL", exploitedInWild: true,  affectedAssets: 47,  patchStatus: "pending",     vendor: "OS Vendor",       published: "2026-03-12" },
  { id: "CVE-DEMO-0002", title: "TLS library heap buffer overflow in handshake",            cvss: 9.1, epss: 0.82, severity: "CRITICAL", exploitedInWild: true,  affectedAssets: 128, patchStatus: "patched",     vendor: "TLS Library",     published: "2026-02-28" },
  { id: "CVE-DEMO-0003", title: "Linux kernel privilege escalation via async I/O",          cvss: 8.4, epss: 0.67, severity: "HIGH",     exploitedInWild: false, affectedAssets: 64,  patchStatus: "patched",     vendor: "Linux Kernel",    published: "2026-03-05" },
  { id: "CVE-DEMO-0004", title: "Web server request smuggling",                              cvss: 7.5, epss: 0.45, severity: "HIGH",     exploitedInWild: false, affectedAssets: 12,  patchStatus: "pending",     vendor: "Web Server",      published: "2026-04-01" },
  { id: "CVE-DEMO-0005", title: "Database authenticated SQL injection",                      cvss: 7.2, epss: 0.38, severity: "HIGH",     exploitedInWild: false, affectedAssets: 8,   patchStatus: "patched",     vendor: "RDBMS",           published: "2025-12-15" },
  { id: "CVE-DEMO-0006", title: "Container runtime escape vulnerability",                    cvss: 8.8, epss: 0.71, severity: "CRITICAL", exploitedInWild: true,  affectedAssets: 34,  patchStatus: "unavailable", vendor: "Container Runtime", published: "2026-03-22" },
  { id: "CVE-DEMO-0007", title: "Reverse proxy HTTP/2 rapid reset denial of service",        cvss: 6.5, epss: 0.29, severity: "MEDIUM",   exploitedInWild: false, affectedAssets: 22,  patchStatus: "patched",     vendor: "Reverse Proxy",   published: "2026-01-18" },
  { id: "CVE-DEMO-0008", title: "In-memory store sandbox escape",                            cvss: 6.8, epss: 0.22, severity: "MEDIUM",   exploitedInWild: false, affectedAssets: 5,   patchStatus: "patched",     vendor: "In-memory Store", published: "2025-11-08" },
  { id: "CVE-DEMO-0009", title: "Container orchestrator API RBAC bypass",                    cvss: 8.1, epss: 0.58, severity: "HIGH",     exploitedInWild: false, affectedAssets: 3,   patchStatus: "pending",     vendor: "Orchestrator",    published: "2026-02-14" },
  { id: "CVE-DEMO-0010", title: "JS runtime path traversal in filesystem module",            cvss: 5.3, epss: 0.12, severity: "MEDIUM",   exploitedInWild: false, affectedAssets: 19,  patchStatus: "patched",     vendor: "JS Runtime",      published: "2026-01-30" },
  { id: "CVE-DEMO-0011", title: "Hypervisor heap overflow: guest to host escape",           cvss: 9.3, epss: 0.88, severity: "CRITICAL", exploitedInWild: true,  affectedAssets: 6,   patchStatus: "pending",     vendor: "Hypervisor",      published: "2026-04-05" },
  { id: "CVE-DEMO-0012", title: "Browser JS engine type confusion, sandbox escape",         cvss: 4.3, epss: 0.08, severity: "LOW",      exploitedInWild: false, affectedAssets: 310, patchStatus: "patched",     vendor: "Browser",         published: "2025-10-22" },
];

const SEV_BADGE: Record<Severity, string> = {
  CRITICAL: "badge-critical",
  HIGH: "badge-high",
  MEDIUM: "badge-medium",
  LOW: "badge-safe",
};

const PATCH_BADGE: Record<string, { label: string; cls: string }> = {
  patched: { label: "Patched", cls: "text-safe bg-safe/10 border border-safe/20" },
  pending: { label: "Pending", cls: "text-warning bg-warning/10 border border-warning/20" },
  unavailable: { label: "No Patch", cls: "text-critical bg-critical/10 border border-critical/20" },
};

type SevFilter = "ALL" | Severity;

export default function VulnerabilitiesPage() {
  const [filter, setFilter] = useState<SevFilter>("ALL");
  const [search, setSearch] = useState("");

  const filtered = CVES.filter((cve) => {
    if (filter !== "ALL" && cve.severity !== filter) return false;
    if (search && !cve.id.toLowerCase().includes(search.toLowerCase()) && !cve.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = { ALL: CVES.length, CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
  for (const c of CVES) counts[c.severity]++;

  return (
    <MotionDiv variants={smoothStagger} initial="hidden" animate="visible" className="p-6 space-y-5">
      <MotionDiv variants={smoothFadeUp}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Bug className="h-5 w-5 text-critical" />
              Vulnerabilities
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">{CVES.length} CVEs tracked · {CVES.filter((c) => c.exploitedInWild).length} exploited in wild</p>
          </div>
          <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </MotionDiv>

      {/* Filters */}
      <MotionDiv variants={smoothFadeUp} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5">
          {(["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setFilter(sev)}
              aria-pressed={filter === sev}
              className={cn(
                "rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)]",
                filter === sev
                  ? sev === "ALL" ? "bg-foreground/10 text-foreground" : SEV_BADGE[sev as Severity]
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              {sev} {counts[sev as keyof typeof counts] > 0 && <span className="ml-1 font-mono">{counts[sev as keyof typeof counts]}</span>}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5">
            <Filter aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              aria-label="Search vulnerabilities by CVE"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search CVEs..."
              className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:rounded-sm w-40"
            />
          </div>
        </div>
      </MotionDiv>

      {/* CVE Table */}
      <MotionDiv variants={smoothFadeUp}>
        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-1 text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">CVE ID</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium text-center">CVSS</th>
                <th className="px-4 py-3 font-medium text-center">EPSS</th>
                <th className="px-4 py-3 font-medium text-center">Exploited</th>
                <th className="px-4 py-3 font-medium text-center">Assets</th>
                <th className="px-4 py-3 font-medium text-center">Patch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((cve) => (
                <tr key={cve.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-bold", SEV_BADGE[cve.severity])}>
                        {cve.severity}
                      </span>
                      <span className="font-mono text-xs text-foreground">{cve.id}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-foreground/80 max-w-[300px] truncate">{cve.title}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn(
                      "font-mono text-xs font-bold",
                      cve.cvss >= 9 ? "text-critical" : cve.cvss >= 7 ? "text-high" : cve.cvss >= 4 ? "text-warning" : "text-safe"
                    )}>
                      {cve.cvss.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="font-mono text-xs text-muted-foreground">{(cve.epss * 100).toFixed(0)}%</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {cve.exploitedInWild ? (
                      <span className="inline-flex items-center gap-1 badge-critical rounded px-1.5 py-0.5 text-[10px] font-bold">
                        <AlertTriangle className="h-2.5 w-2.5" /> YES
                      </span>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-xs text-foreground">{cve.affectedAssets}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", PATCH_BADGE[cve.patchStatus]?.cls)}>
                      {PATCH_BADGE[cve.patchStatus]?.label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden space-y-2">
          {filtered.map((cve) => (
            <div key={cve.id} className="rounded-xl border border-border bg-card p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-bold", SEV_BADGE[cve.severity])}>
                    {cve.severity}
                  </span>
                  <span className="font-mono text-xs text-foreground">{cve.id}</span>
                </div>
                <span className={cn(
                  "font-mono text-xs font-bold",
                  cve.cvss >= 9 ? "text-critical" : cve.cvss >= 7 ? "text-high" : "text-warning"
                )}>
                  CVSS {cve.cvss.toFixed(1)}
                </span>
              </div>
              <p className="text-xs text-foreground/80">{cve.title}</p>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span>EPSS {(cve.epss * 100).toFixed(0)}%</span>
                <span>{cve.affectedAssets} assets</span>
                <span className={cn("rounded px-1.5 py-0.5 font-semibold", PATCH_BADGE[cve.patchStatus]?.cls)}>
                  {PATCH_BADGE[cve.patchStatus]?.label}
                </span>
                {cve.exploitedInWild && (
                  <span className="badge-critical rounded px-1.5 py-0.5 font-bold flex items-center gap-1">
                    <AlertTriangle className="h-2.5 w-2.5" /> Exploited
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
            No vulnerabilities match your filters.
          </div>
        )}
      </MotionDiv>
    </MotionDiv>
  );
}
