"use client";

import { MotionDiv, SafeAnimatePresence } from "@/lib/motion";
import { Shield, AlertTriangle, Search, Filter, Lock, Unlock, RefreshCw, Monitor, HardDrive, Cpu, ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

type EndpointStatus = "online" | "offline" | "isolated" | "compromised";
type OSType = "Windows" | "macOS" | "Linux";
interface Endpoint {
  id: string;
  hostname: string;
  status: EndpointStatus;
  os: OSType;
  ip: string;
  user: string;
  lastSeen: string;
  threatsDetected: number;
  activeProcesses: number;
  cpuUsage: number;
  memoryUsage: number;
  isolationEligible: boolean;
}

const ENDPOINTS: Endpoint[] = [
  { id: "EP-28471", hostname: "WIN-FINANCE-04", status: "isolated", os: "Windows", ip: "10.0.4.112", user: "jdoe", lastSeen: "2 min ago", threatsDetected: 2, activeProcesses: 87, cpuUsage: 67, memoryUsage: 72, isolationEligible: true },
  { id: "EP-28470", hostname: "WIN-DEV-07", status: "compromised", os: "Windows", ip: "10.0.5.89", user: "jchen", lastSeen: "5 min ago", threatsDetected: 5, activeProcesses: 102, cpuUsage: 89, memoryUsage: 84, isolationEligible: true },
  { id: "EP-28469", hostname: "MAC-DESIGN-03", status: "online", os: "macOS", ip: "10.0.6.41", user: "sara", lastSeen: "1 min ago", threatsDetected: 0, activeProcesses: 145, cpuUsage: 23, memoryUsage: 45, isolationEligible: true },
  { id: "EP-28468", hostname: "LNX-SRV-PROD-01", status: "online", os: "Linux", ip: "10.0.2.15", user: "svc-ansible", lastSeen: "Just now", threatsDetected: 0, activeProcesses: 212, cpuUsage: 34, memoryUsage: 58, isolationEligible: true },
  { id: "EP-28467", hostname: "WIN-FILESRV-02", status: "isolated", os: "Windows", ip: "10.0.4.200", user: "SYSTEM", lastSeen: "15 min ago", threatsDetected: 1, activeProcesses: 64, cpuUsage: 45, memoryUsage: 62, isolationEligible: true },
  { id: "EP-28466", hostname: "WIN-HR-04", status: "offline", os: "Windows", ip: "10.0.7.33", user: "mbrown", lastSeen: "2 days ago", threatsDetected: 0, activeProcesses: 0, cpuUsage: 0, memoryUsage: 0, isolationEligible: false },
  { id: "EP-28465", hostname: "MAC-EXEC-01", status: "online", os: "macOS", ip: "10.0.6.77", user: "ceo", lastSeen: "3 min ago", threatsDetected: 0, activeProcesses: 118, cpuUsage: 18, memoryUsage: 39, isolationEligible: true },
  { id: "EP-28464", hostname: "LNX-DB-PRIMARY", status: "online", os: "Linux", ip: "10.0.2.50", user: "postgres", lastSeen: "Just now", threatsDetected: 0, activeProcesses: 167, cpuUsage: 52, memoryUsage: 71, isolationEligible: true },
];

const STATS = [
  { label: "Total Endpoints", value: ENDPOINTS.length.toString(), icon: Monitor },
  { label: "Online", value: ENDPOINTS.filter((e) => e.status === "online").length.toString(), icon: Shield },
  { label: "Isolated", value: ENDPOINTS.filter((e) => e.status === "isolated").length.toString(), icon: Lock },
  { label: "Compromised", value: ENDPOINTS.filter((e) => e.status === "compromised").length.toString(), icon: AlertTriangle },
];

const STATUS_BADGE: Record<EndpointStatus, string> = {
  online: "bg-safe/10 text-safe border-safe/20",
  offline: "bg-muted/10 text-muted-foreground border-border",
  isolated: "bg-warning/10 text-warning border-warning/20",
  compromised: "bg-critical/10 text-critical border-critical/20",
};

const STATUS_LABEL: Record<EndpointStatus, string> = {
  online: "Online",
  offline: "Offline",
  isolated: "Isolated",
  compromised: "Compromised",
};

export default function EndpointsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<EndpointStatus | "ALL">("ALL");
  const [osFilter, setOsFilter] = useState<OSType | "ALL">("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);

  const visible = useMemo(() => {
    return ENDPOINTS.filter((ep) => {
      const matchSearch = search === "" ||
        ep.hostname.toLowerCase().includes(search.toLowerCase()) ||
        ep.user.toLowerCase().includes(search.toLowerCase()) ||
        ep.ip.includes(search);
      const matchStatus = statusFilter === "ALL" || ep.status === statusFilter;
      const matchOs = osFilter === "ALL" || ep.os === osFilter;
      return matchSearch && matchStatus && matchOs;
    });
  }, [search, statusFilter, osFilter]);

  const osTypes = Array.from(new Set(ENDPOINTS.map((e) => e.os))) as OSType[];

  return (
    <div className="p-3 sm:p-6 space-y-5 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Shield className="h-5 w-5 text-brand-accent" />
            Endpoint Management
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">EDR live process visibility · One-click isolation · 99.7% detection rate</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Refresh endpoints" className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)]">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STATS.map((stat, i) => (
          <MotionDiv
            key={stat.label}
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-lg border border-border bg-surface-1 p-3"
          >
            <div className="flex items-center gap-2 mb-1">
              <stat.icon className="h-4 w-4 text-brand-accent" />
              <span className="text-xs text-muted-foreground">{stat.label}</span>
            </div>
            <div className="text-lg font-bold text-foreground">{stat.value}</div>
          </MotionDiv>
        ))}
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search endpoints by hostname, user, or IP..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface-2 pl-10 pr-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-background placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <div className="flex items-center gap-1.5 flex-wrap">
            {(["ALL", "online", "offline", "isolated", "compromised"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)] aria-pressed:bg-surface-3 hover:bg-surface-2/50"
              >
                {status === "ALL" ? "All Status" : STATUS_LABEL[status]}
              </button>
            ))}
          </div>
          <div className="w-px h-5 bg-border" />
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setOsFilter("ALL")}
              aria-pressed={osFilter === "ALL"}
              className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)] aria-pressed:bg-surface-3 hover:bg-surface-2/50"
            >
              All OS
            </button>
            {osTypes.map((os) => (
              <button
                key={os}
                onClick={() => setOsFilter(os)}
                aria-pressed={osFilter === os}
                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)] aria-pressed:bg-surface-3 hover:bg-surface-2/50"
              >
                {os}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Endpoints grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {visible.map((ep, i) => (
          <MotionDiv
            key={ep.id}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i < 6 ? i * 0.04 : 0 }}
            className="rounded-xl border border-border bg-surface-1 overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setExpanded(expanded === ep.id ? null : ep.id)}
              aria-expanded={expanded === ep.id}
              aria-controls={`ep-${ep.id}-details`}
              className="w-full text-left px-4 py-3.5 hover:bg-surface-2/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-accent)] focus-visible:bg-surface-2/60 space-y-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-foreground">{ep.hostname}</span>
                    <span className={`text-[10px] rounded px-1.5 py-0.5 font-medium border ${STATUS_BADGE[ep.status]}`}>
                      {STATUS_LABEL[ep.status]}
                    </span>
                    <span className="text-xs text-muted-foreground border border-border rounded px-1.5 py-px">{ep.os}</span>
                    {ep.threatsDetected > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs text-critical">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        {ep.threatsDetected} threat{ep.threatsDetected > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>User: <span className="font-mono text-foreground/60">{ep.user}</span></span>
                    <span>IP: <span className="font-mono text-foreground/60">{ep.ip}</span></span>
                    <span className="flex items-center gap-1">
                      <Monitor className="h-3 w-3" aria-hidden="true" />
                      {ep.lastSeen}
                    </span>
                  </div>
                </div>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform shrink-0 ${expanded === ep.id ? "rotate-180" : ""}`} aria-hidden="true" />
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs pt-2 border-t border-border/50">
                <div>
                  <div className="text-muted-foreground flex items-center gap-1 mb-1">
                    <Cpu className="h-3 w-3" aria-hidden="true" />
                    CPU
                  </div>
                  <div className="font-mono text-foreground/80">{ep.status === "offline" ? "-" : ep.cpuUsage + "%"}</div>
                </div>
                <div>
                  <div className="text-muted-foreground flex items-center gap-1 mb-1">
                    <HardDrive className="h-3 w-3" aria-hidden="true" />
                    Memory
                  </div>
                  <div className="font-mono text-foreground/80">{ep.status === "offline" ? "-" : ep.memoryUsage + "%"}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Processes</div>
                  <div className="font-mono text-foreground/80">{ep.activeProcesses}</div>
                </div>
              </div>
            </button>

            <SafeAnimatePresence>
              {expanded === ep.id && (
                <MotionDiv
                  id={`ep-${ep.id}-details`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-border bg-surface-2/50 px-4 py-3 space-y-3"
                >
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div><div className="text-muted-foreground">Endpoint ID</div><div className="font-mono text-foreground">{ep.id}</div></div>
                  <div><div className="text-muted-foreground">Last Seen</div><div className="text-foreground">{ep.lastSeen}</div></div>
                  <div><div className="text-muted-foreground">Operating System</div><div className="text-foreground">{ep.os}</div></div>
                  <div><div className="text-muted-foreground">Active Processes</div><div className="font-mono text-foreground">{ep.activeProcesses}</div></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ep.isolationEligible && ep.status !== "offline" && (
                    <>
                      {ep.status === "isolated" ? (
                        <button className="inline-flex items-center gap-1.5 rounded-lg bg-safe/10 border border-safe/20 px-3 py-1.5 text-xs font-medium text-safe hover:bg-safe/20 transition-colors">
                          <Unlock className="h-3 w-3" />
                          Release Isolation
                        </button>
                      ) : (
                        <button className="inline-flex items-center gap-1.5 rounded-lg bg-warning/10 border border-warning/20 px-3 py-1.5 text-xs font-medium text-warning hover:bg-warning/20 transition-colors">
                          <Lock className="h-3 w-3" />
                          Isolate Endpoint
                        </button>
                      )}
                    </>
                  )}
                  <button className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-3 transition-colors">
                    View Processes
                  </button>
                  <button className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-3 transition-colors">
                    Run Scan
                  </button>
                  {ep.threatsDetected > 0 && (
                    <button className="inline-flex items-center gap-1.5 rounded-lg bg-critical/10 border border-critical/20 px-3 py-1.5 text-xs font-medium text-critical hover:bg-critical/20 transition-colors">
                      <AlertTriangle className="h-3 w-3" />
                      View Threats
                    </button>
                  )}
                </div>
              </MotionDiv>
              )}
            </SafeAnimatePresence>
          </MotionDiv>
        ))}
      </div>

      {visible.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-surface-1/50 p-12 text-center">
          <Monitor className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No endpoints found</h3>
          <p className="text-sm text-muted-foreground mb-4">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
}
