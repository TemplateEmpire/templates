"use client";

import { MotionDiv, SafeAnimatePresence } from "@/lib/motion";
import { Play, Plus, Search, Filter, CheckCircle2, FileText, Copy, ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

type PlaybookStatus = "active" | "draft" | "archived";
type PlaybookCategory = "incident-response" | "threat-hunting" | "compliance" | "automation";

interface Playbook {
  id: string;
  name: string;
  category: PlaybookCategory;
  status: PlaybookStatus;
  description: string;
  lastRun: string;
  totalRuns: number;
  avgDuration: string;
  successRate: number;
  steps: number;
  author: string;
}

const PLAYBOOKS: Playbook[] = [
  {
    id: "PB-001",
    name: "Ransomware Containment",
    category: "incident-response",
    status: "active",
    description: "Isolate infected endpoints, kill malicious processes, preserve forensic evidence, and notify stakeholders.",
    lastRun: "2 hours ago",
    totalRuns: 847,
    avgDuration: "4m 32s",
    successRate: 98.8,
    steps: 12,
    author: "SOC Team",
  },
  {
    id: "PB-002",
    name: "Phishing Campaign Takedown",
    category: "incident-response",
    status: "active",
    description: "Identify phishing emails, purge from inboxes, block sender domains, and reset compromised credentials.",
    lastRun: "5 hours ago",
    totalRuns: 1243,
    avgDuration: "2m 18s",
    successRate: 99.2,
    steps: 8,
    author: "Intel Team",
  },
  {
    id: "PB-003",
    name: "Suspicious Login Investigation",
    category: "threat-hunting",
    status: "active",
    description: "Enrich anomalous login events, check geo-velocity, device fingerprint, and risk-score the user session.",
    lastRun: "1 day ago",
    totalRuns: 562,
    avgDuration: "1m 45s",
    successRate: 96.4,
    steps: 6,
    author: "SOC Team",
  },
  {
    id: "PB-004",
    name: "Cloud Storage Exfil Detection",
    category: "threat-hunting",
    status: "active",
    description: "Detect unusual volume spikes in S3/GCS access, enumerate recently uploaded objects, flag PII exposure.",
    lastRun: "3 days ago",
    totalRuns: 234,
    avgDuration: "3m 12s",
    successRate: 94.1,
    steps: 10,
    author: "Cloud Sec",
  },
  {
    id: "PB-005",
    name: "SOC 2 Evidence Collection",
    category: "compliance",
    status: "active",
    description: "Gather access logs, permission changes, and audit trails for SOC 2 Type II annual attestation.",
    lastRun: "1 week ago",
    totalRuns: 12,
    avgDuration: "8m 45s",
    successRate: 100,
    steps: 15,
    author: "GRC Team",
  },
  {
    id: "PB-006",
    name: "ISO 27001 Gap Analysis",
    category: "compliance",
    status: "draft",
    description: "Automated control assessment against Annex A.9, A.18 with remediation task generation.",
    lastRun: "Never",
    totalRuns: 0,
    avgDuration: "-",
    successRate: 0,
    steps: 22,
    author: "GRC Team",
  },
  {
    id: "PB-007",
    name: "Onboard New Employee",
    category: "automation",
    status: "active",
    description: "Provision identity-provider groups, chat channels, and ticketing access, and assign security awareness training modules.",
    lastRun: "4 hours ago",
    totalRuns: 2147,
    avgDuration: "45s",
    successRate: 99.7,
    steps: 5,
    author: "IT Ops",
  },
  {
    id: "PB-008",
    name: "Offboard Employee: Revoked Access",
    category: "automation",
    status: "active",
    description: "Disable the identity provider, revoke SSH keys, remove from SSO, archive home directory, and notify data owners.",
    lastRun: "6 hours ago",
    totalRuns: 892,
    avgDuration: "1m 20s",
    successRate: 99.9,
    steps: 7,
    author: "IT Ops",
  },
];

const CATEGORY_LABELS: Record<PlaybookCategory, string> = {
  "incident-response": "Incident Response",
  "threat-hunting": "Threat Hunting",
  "compliance": "Compliance",
  "automation": "Automation",
};

const STATUS_BADGE: Record<PlaybookStatus, string> = {
  active: "bg-safe/10 text-safe border-safe/20",
  draft: "bg-warning/10 text-warning border-warning/20",
  archived: "bg-muted text-muted-foreground border-border",
};

export default function PlaybooksPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<PlaybookCategory | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<PlaybookStatus | "ALL">("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);

  const visible = useMemo(() => {
    return PLAYBOOKS.filter((pb) => {
      const matchSearch = search === "" ||
        pb.name.toLowerCase().includes(search.toLowerCase()) ||
        pb.description.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === "ALL" || pb.category === categoryFilter;
      const matchStatus = statusFilter === "ALL" || pb.status === statusFilter;
      return matchSearch && matchCategory && matchStatus;
    });
  }, [search, categoryFilter, statusFilter]);

  const categories = Array.from(new Set(PLAYBOOKS.map((p) => p.category))) as PlaybookCategory[];

  return (
    <div className="p-3 sm:p-6 space-y-5 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-accent" />
            SOAR Playbooks
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Visual workflow builder · {PLAYBOOKS.filter((p) => p.status === "active").length} active playbooks · {PLAYBOOKS.reduce((sum, p) => sum + p.totalRuns, 0).toLocaleString("en-US")} total runs
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand-accent)] text-[var(--brand-accent-foreground)] px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)]">
          <Plus className="h-4 w-4" />
          Create Playbook
        </button>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search playbooks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface-2 pl-10 pr-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-background placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground" />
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
          <div className="w-px h-5 bg-border" />
          <div className="flex items-center gap-1.5">
            {(["ALL", "active", "draft", "archived"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)] aria-pressed:bg-surface-3 hover:bg-surface-2/50"
              >
                {status === "ALL" ? "All Status" : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Playbook grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {visible.map((pb, i) => (
          <MotionDiv
            key={pb.id}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i < 6 ? i * 0.04 : 0 }}
            className="rounded-xl border border-border bg-surface-1 overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setExpanded(expanded === pb.id ? null : pb.id)}
              aria-expanded={expanded === pb.id}
              aria-controls={`pb-${pb.id}-details`}
              className="w-full text-left px-4 py-3.5 hover:bg-surface-2/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-accent)] focus-visible:bg-surface-2/60 space-y-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-foreground">{pb.name}</span>
                    <span className={`text-[10px] rounded px-1.5 py-0.5 font-medium border ${STATUS_BADGE[pb.status]}`}>
                      {pb.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{pb.description}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3 w-3" aria-hidden="true" />
                      {pb.steps} steps
                    </span>
                    <span>•</span>
                    <span>By {pb.author}</span>
                  </div>
                </div>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform shrink-0 ${expanded === pb.id ? "rotate-180" : ""}`} aria-hidden="true" />
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs pt-2 border-t border-border/50">
                <div>
                  <div className="text-muted-foreground">Last run</div>
                  <div className="font-mono text-foreground/80">{pb.lastRun}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Avg duration</div>
                  <div className="font-mono text-foreground/80">{pb.avgDuration}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Success rate</div>
                  <div className={`font-mono font-medium ${pb.successRate >= 98 ? "text-safe" : pb.successRate >= 95 ? "text-warning" : "text-critical"}`}>
                    {pb.successRate > 0 ? pb.successRate.toFixed(1) + "%" : "-"}
                  </div>
                </div>
              </div>
            </button>

            <SafeAnimatePresence>
              {expanded === pb.id && (
                <MotionDiv
                  id={`pb-${pb.id}-details`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-border bg-surface-2/50 px-4 py-3 space-y-3"
                >
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div><div className="text-muted-foreground">Total runs</div><div className="font-mono text-foreground">{pb.totalRuns.toLocaleString("en-US")}</div></div>
                  <div><div className="text-muted-foreground">Category</div><div className="text-foreground">{CATEGORY_LABELS[pb.category]}</div></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button className="inline-flex items-center gap-1.5 rounded-lg bg-brand-accent/10 border border-brand-accent/20 px-3 py-1.5 text-xs font-medium text-brand-accent hover:bg-brand-accent/20 transition-colors">
                    <Play className="h-3 w-3" />
                    Run Playbook
                  </button>
                  <button className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-3 transition-colors">
                    <Copy className="h-3 w-3" />
                    Duplicate
                  </button>
                  <button className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-3 transition-colors">
                    Edit Steps
                  </button>
                  {pb.status === "draft" && (
                    <button className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-safe hover:bg-safe/10 transition-colors">
                      <CheckCircle2 className="h-3 w-3" />
                      Publish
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
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No playbooks found</h3>
          <p className="text-sm text-muted-foreground mb-4">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
}
