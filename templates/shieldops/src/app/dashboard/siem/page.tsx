"use client";

import { MotionDiv, SafeAnimatePresence } from "@/lib/motion";
import { Search, Filter, TrendingUp, AlertCircle, Activity, Clock, Zap, ChevronDown, Download, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

type EventSeverity = "critical" | "high" | "medium" | "low" | "info";
type EventCategory = "auth" | "network" | "endpoint" | "cloud" | "data";

interface SecurityEvent {
  id: string;
  timestamp: string;
  severity: EventSeverity;
  category: EventCategory;
  source: string;
  message: string;
  correlationRule: string;
  iocCount: number;
  user?: string;
  ip?: string;
  hostname?: string;
}

const RECENT_EVENTS: SecurityEvent[] = [
  { id: "EVT-8923471", timestamp: "2026-06-16T14:32:18Z", severity: "critical", category: "auth", source: "Identity Provider", message: "Impossible travel: London login 2h after Tokyo logout", correlationRule: "GEO-VELOCITY-001", iocCount: 3, user: "jdoe@example.com", ip: "185.220.101.42" },
  { id: "EVT-8923470", timestamp: "2026-06-16T14:31:45Z", severity: "high", category: "network", source: "Firewall", message: "C2 beaconing to known-bad domain: cryptolock[.]refund", correlationRule: "C2-BEACON-007", iocCount: 5, hostname: "WIN-FINANCE-04", ip: "10.0.4.112" },
  { id: "EVT-8923469", timestamp: "2026-06-16T14:31:12Z", severity: "high", category: "endpoint", source: "EDR", message: "Suspicious PowerShell: encoded command + bypass execution policy", correlationRule: "PS-ENCODED-003", iocCount: 2, hostname: "WIN-DEV-07", user: "jchen" },
  { id: "EVT-8923468", timestamp: "2026-06-16T14:30:58Z", severity: "medium", category: "cloud", source: "Cloud Audit Log", message: "Privilege escalation: admin role assumed without MFA", correlationRule: "CLOUD-PRIVESC-012", iocCount: 1, user: "svc-deploy@example.com" },
  { id: "EVT-8923467", timestamp: "2026-06-16T14:30:21Z", severity: "medium", category: "data", source: "Database", message: "Unusual query pattern: 8,000 reads in 60s from analytics service", correlationRule: "DB-ABUSE-004", iocCount: 0 },
  { id: "EVT-8923466", timestamp: "2026-06-16T14:29:44Z", severity: "low", category: "network", source: "Firewall", message: "Port scan from external IP: 1,400 probes in 3m", correlationRule: "RECON-PORTSCAN-001", iocCount: 1, ip: "45.142.212.89" },
  { id: "EVT-8923465", timestamp: "2026-06-16T14:28:33Z", severity: "info", category: "auth", source: "Identity Provider", message: "Successful MFA challenge for jdoe@example.com", correlationRule: "AUTH-SUCCESS-001", iocCount: 0, user: "jdoe@example.com" },
  { id: "EVT-8923464", timestamp: "2026-06-16T14:27:15Z", severity: "high", category: "endpoint", source: "EDR", message: "Ransomware process behaviour: VSS deletion + encryption APIs", correlationRule: "RANSOMWARE-VSS-002", iocCount: 7, hostname: "WIN-FILESRV-02" },
];

const STATS = [
  { label: "Events/sec", value: "12.4K", change: "+8%", icon: Activity },
  { label: "Correlation Rules", value: "2,047", change: "Active", icon: Zap },
  { label: "UEBA Alerts", value: "23", change: "Today", icon: TrendingUp },
  { label: "Critical Events", value: "147", change: "Last 24h", icon: AlertCircle },
];

const SEV_ORDER: EventSeverity[] = ["critical", "high", "medium", "low", "info"];
const SEV_BADGE: Record<EventSeverity, string> = {
  critical: "bg-critical/10 text-critical border-critical/20",
  high: "bg-warning/10 text-warning border-warning/20",
  medium: "bg-info/10 text-info border-info/20",
  low: "bg-muted/10 text-muted-foreground border-border",
  info: "bg-safe/10 text-safe border-safe/20",
};

const CATEGORY_LABELS: Record<EventCategory, string> = {
  auth: "Authentication",
  network: "Network",
  endpoint: "Endpoint",
  cloud: "Cloud",
  data: "Data",
};

export default function SiemPage() {
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState<EventSeverity | "ALL">("ALL");
  const [categoryFilter, setCategoryFilter] = useState<EventCategory | "ALL">("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);

  const visible = useMemo(() => {
    return RECENT_EVENTS.filter((evt) => {
      const matchSearch = search === "" ||
        evt.message.toLowerCase().includes(search.toLowerCase()) ||
        evt.correlationRule.toLowerCase().includes(search.toLowerCase()) ||
        evt.id.toLowerCase().includes(search.toLowerCase());
      const matchSev = severityFilter === "ALL" || evt.severity === severityFilter;
      const matchCat = categoryFilter === "ALL" || evt.category === categoryFilter;
      return matchSearch && matchSev && matchCat;
    });
  }, [search, severityFilter, categoryFilter]);

  const categories = Array.from(new Set(RECENT_EVENTS.map((e) => e.category))) as EventCategory[];

  return (
    <div className="p-3 sm:p-6 space-y-5 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Activity className="h-5 w-5 text-brand-accent" />
            SIEM Operations
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Sub-second search · 2,000+ correlation rules · UEBA-powered anomaly detection</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-3 transition-colors">
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
          <button type="button" aria-label="Refresh events" className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)]">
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
            <div className="text-xs text-muted-foreground">{stat.change}</div>
          </MotionDiv>
        ))}
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search events by message, rule, or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface-2 pl-10 pr-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-background placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <div className="flex items-center gap-1.5 flex-wrap">
            {(["ALL", ...SEV_ORDER] as const).map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                aria-pressed={severityFilter === sev}
                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)] aria-pressed:bg-surface-3 hover:bg-surface-2/50"
              >
                {sev === "ALL" ? "All Severity" : sev.charAt(0).toUpperCase() + sev.slice(1)}
              </button>
            ))}
          </div>
          <div className="w-px h-5 bg-border" />
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setCategoryFilter("ALL")}
              aria-pressed={categoryFilter === "ALL"}
              className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)] aria-pressed:bg-surface-3 hover:bg-surface-2/50"
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                aria-pressed={categoryFilter === cat}
                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)] aria-pressed:bg-surface-3 hover:bg-surface-2/50"
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Events table */}
      <div className="rounded-xl border border-border bg-surface-1 overflow-hidden">
        <div className="divide-y divide-border">
          {visible.map((evt, i) => (
            <MotionDiv
              key={evt.id}
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i < 5 ? i * 0.04 : 0 }}
              className="transition-colors hover:bg-surface-2/30"
            >
              <button
                type="button"
                onClick={() => setExpanded(expanded === evt.id ? null : evt.id)}
                aria-expanded={expanded === evt.id}
                aria-controls={`evt-${evt.id}-details`}
                className="w-full flex items-start gap-3 px-4 py-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-accent)] focus-visible:bg-surface-2/50"
              >
                <span className={`${SEV_BADGE[evt.severity]} text-[10px] rounded px-1.5 py-0.5 font-mono font-semibold shrink-0 mt-0.5`}>
                  {evt.severity.toUpperCase()}
                </span>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-muted-foreground">{evt.id}</span>
                    <span className="text-xs text-muted-foreground border border-border rounded px-1.5 py-px">{evt.source}</span>
                    <span className="text-xs text-info font-mono">{evt.correlationRule}</span>
                  </div>
                  <p className="text-sm text-foreground/80 line-clamp-2">{evt.message}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {new Date(evt.timestamp).toLocaleTimeString("en-US", { timeZone: "UTC" })}
                    </span>
                    {evt.user && <span>User: <span className="font-mono text-foreground/60">{evt.user}</span></span>}
                    {evt.hostname && <span>Host: <span className="font-mono text-foreground/60">{evt.hostname}</span></span>}
                    {evt.ip && <span>IP: <span className="font-mono text-foreground/60">{evt.ip}</span></span>}
                    {evt.iocCount > 0 && <span>{evt.iocCount} IOCs</span>}
                  </div>
                </div>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform shrink-0 mt-2 ${expanded === evt.id ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>

              <SafeAnimatePresence>
                {expanded === evt.id && (
                  <MotionDiv
                    id={`evt-${evt.id}-details`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-border bg-surface-2/50 px-4 py-3"
                  >
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs mb-3">
                    <div><div className="text-muted-foreground mb-1">Event ID</div><div className="font-mono text-foreground">{evt.id}</div></div>
                    <div><div className="text-muted-foreground mb-1">Timestamp</div><div className="text-foreground">{new Date(evt.timestamp).toLocaleString("en-US")}</div></div>
                    <div><div className="text-muted-foreground mb-1">Correlation Rule</div><div className="font-mono text-info">{evt.correlationRule}</div></div>
                    <div><div className="text-muted-foreground mb-1">Source</div><div className="text-foreground">{evt.source}</div></div>
                    {evt.user && <div><div className="text-muted-foreground mb-1">User</div><div className="font-mono text-foreground">{evt.user}</div></div>}
                    {evt.hostname && <div><div className="text-muted-foreground mb-1">Hostname</div><div className="font-mono text-foreground">{evt.hostname}</div></div>}
                    {evt.ip && <div><div className="text-muted-foreground mb-1">IP Address</div><div className="font-mono text-foreground">{evt.ip}</div></div>}
                    <div><div className="text-muted-foreground mb-1">IOC Count</div><div className="font-mono text-foreground">{evt.iocCount}</div></div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button className="rounded-lg bg-critical/10 border border-critical/20 px-3 py-1.5 text-xs font-medium text-critical hover:bg-critical/20 transition-colors">
                      Investigate
                    </button>
                    <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-3 transition-colors">
                      View Correlations
                    </button>
                    <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-3 transition-colors">
                      Add to Case
                    </button>
                  </div>
                </MotionDiv>
                )}
              </SafeAnimatePresence>
            </MotionDiv>
          ))}
        </div>
      </div>

      {visible.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-surface-1/50 p-12 text-center">
          <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No events found</h3>
          <p className="text-sm text-muted-foreground mb-4">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
}
