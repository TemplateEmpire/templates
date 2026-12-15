"use client";

import { MotionDiv } from "@/lib/motion";
import { AlertTriangle, Filter, RefreshCw, ExternalLink, ChevronDown, Clock } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO";

interface Threat {
  id:       string;
  sev:      Severity;
  type:     string;
  actor:    string;
  target:   string;
  desc:     string;
  time:     string;
  iocs:     number;
  mitre:    string;
  resolved: boolean;
}

const INITIAL_THREATS: Threat[] = [
  { id: "THR-7821", sev: "CRITICAL", type: "Ransomware",       actor: "CRYPTO-ECHO",      target: "Finance-DC-01",     desc: "Pre-encryption staging detected. VSS deletion in progress.",          time: "0m ago",  iocs: 14, mitre: "T1486",  resolved: false },
  { id: "THR-7820", sev: "CRITICAL", type: "APT C2",           actor: "FROST-BEAR",       target: "10.0.1.47",         desc: "Nation-state-cluster C2 beaconing over HTTPS. Certificate mismatch.", time: "2m ago",  iocs: 7,  mitre: "T1071.001", resolved: false },
  { id: "THR-7819", sev: "HIGH",     type: "Lateral Movement", actor: "Unknown",          target: "WIN-AD-PROD",       desc: "SMB relay attack targeting domain controller. Pass-the-hash.",        time: "7m ago",  iocs: 3,  mitre: "T1557",  resolved: false },
  { id: "THR-7818", sev: "HIGH",     type: "Priv. Escalation", actor: "Unknown",          target: "WIN-WS-04",         desc: "CVE-DEMO-0001 exploitation attempt. Token impersonation.",            time: "11m ago", iocs: 2,  mitre: "T1068",  resolved: false },
  { id: "THR-7817", sev: "HIGH",     type: "Data Exfiltration",actor: "Unknown",          target: "S3://prod-backups", desc: "4.2 GB read in 18 minutes. Destination: third-party file-sharing service.", time: "19m ago", iocs: 5,  mitre: "T1048",  resolved: false },
  { id: "THR-7816", sev: "MEDIUM",   type: "Phishing",         actor: "OPS-MERIDIAN",     target: "hr@example.com",    desc: "BEC campaign targeting HR. Lookalike domain ceo.example.",            time: "27m ago", iocs: 4,  mitre: "T1566",  resolved: false },
  { id: "THR-7815", sev: "MEDIUM",   type: "Recon",            actor: "Unknown",    target: "192.168.0.0/24",    desc: "Port scan from TOR exit node 185.220.101.x, 3,200 probes.",          time: "34m ago", iocs: 1,  mitre: "T1046",  resolved: true  },
  { id: "THR-7814", sev: "MEDIUM",   type: "Credential Abuse", actor: "Unknown",    target: "admin@example.com",  desc: "12 failed MFA attempts in 5 minutes. Account temporarily locked.",    time: "41m ago", iocs: 0,  mitre: "T1110",  resolved: true  },
  { id: "THR-7813", sev: "LOW",      type: "Policy Violation", actor: "jdoe",       target: "CLOUD-DEV",         desc: "Developer accessed production secrets outside working hours.",         time: "1h ago",  iocs: 0,  mitre: "T1552",  resolved: true  },
  { id: "THR-7812", sev: "INFO",     type: "IOC Update",       actor: "Intel Team", target: "Global",            desc: "1,247 new indicators ingested from 3 commercial and open-source intel sources.", time: "1h ago",  iocs: 1247, mitre: "-",    resolved: true  },
];

const SEV_ORDER: Severity[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"];
import { SEV_BADGE } from "@/lib/severity";

export default function ThreatFeedPage() {
  const [threats, setThreats]   = useState(INITIAL_THREATS);
  const [filter, setFilter]     = useState<Severity | "ALL">("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const idCounter = useRef(0);

  useEffect(() => {
    // Honour prefers-reduced-motion: skip auto-spawn so we don't churn the
    // list (with animated entry + aria-live announcements) every 8s for
    // users who asked the OS to reduce motion. Initial threats still show.
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const spawn = () => {
      const sev: Severity = Math.random() < 0.2 ? "CRITICAL" : Math.random() < 0.4 ? "HIGH" : "MEDIUM";
      const idx = idCounter.current++;
      const newThreat: Threat = {
        id:   `THR-${7822 + idx}`,
        sev,
        type: (["Port Scan","Malware Drop","Phishing","C2 Comms","Recon"] as ["Port Scan","Malware Drop","Phishing","C2 Comms","Recon"])[Math.floor(Math.random()*5)] ?? "Recon",
        actor:   "Unknown",
        target:  `10.0.${Math.floor(Math.random()*5)}.${Math.floor(Math.random()*255)}`,
        desc:    "Automated detection: pending analyst review.",
        time:    "just now",
        iocs:    Math.floor(Math.random() * 8),
        mitre:   `T${1000 + Math.floor(Math.random() * 600)}`,
        resolved: false,
      };
      setThreats((prev) => [newThreat, ...prev.slice(0, 19)]);
      setAnnouncement(`New ${newThreat.sev} threat: ${newThreat.type} on ${newThreat.target}`);
    };
    let t = setInterval(spawn, 8000);
    const onVis = () => {
      if (document.hidden) { clearInterval(t); }
      else { t = setInterval(spawn, 8000); }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  const visible = useMemo(() => threats.filter((t) => filter === "ALL" || t.sev === filter), [threats, filter]);

  return (
    <div className="p-3 sm:p-6 space-y-5 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-critical" />
            Threat Intelligence Feed
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Live stream · Auto-refreshes every 8 seconds</p>
        </div>
        <div className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4 text-info animate-spin" style={{ animationDuration: "3s" }} aria-hidden="true" />
          <span className="text-xs text-muted-foreground font-mono">Streaming</span>
        </div>
      </div>

      {/* Screen-reader-only status region for new threats. aria-live is "off"
          (not "polite") because the demo feed auto-spawns a row every 8s with
          no pause control — a live region here would interrupt screen-reader
          users indefinitely. role="status" is retained so the region can still
          be reached on demand; reduced-motion users get no spawns at all (see
          the effect above). */}
      <div role="status" aria-live="off" className="sr-only">
        {announcement}
      </div>

      {/* Severity filter tabs */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <Filter className="h-3.5 w-3.5 text-muted-foreground mr-1" />
        {(["ALL", ...SEV_ORDER] as const).map((sev) => (
          <button key={sev}
            onClick={() => setFilter(sev)}
            aria-pressed={filter === sev}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)] ${
              filter === sev
                ? "bg-surface-3 text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {sev === "ALL" ? "All" : sev}
            {sev !== "ALL" && (
              <span className="ml-1.5 font-mono opacity-60">
                {threats.filter((t) => t.sev === sev).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Feed — desktop */}
      <div className="rounded-xl border border-border bg-surface-1 overflow-hidden hidden sm:block">
        <div className="divide-y divide-border">
          {visible.map((threat, i) => (
            <MotionDiv
              key={threat.id}
              initial={{ y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i < 3 ? i * 0.04 : 0 }}
              className={`transition-colors ${threat.resolved ? "opacity-50" : ""}`}
            >
              <button
                type="button"
                onClick={() => setExpanded(expanded === threat.id ? null : threat.id)}
                aria-expanded={expanded === threat.id}
                aria-controls={`threat-${threat.id}-details`}
                className="w-full flex items-start gap-3 px-5 py-3.5 text-left cursor-pointer hover:bg-surface-2/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-accent)] focus-visible:bg-surface-2/50"
              >
                <span className={`${SEV_BADGE[threat.sev]} text-[10px] rounded px-1.5 py-0.5 font-mono font-semibold shrink-0 mt-0.5`}>
                  {threat.sev}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-muted-foreground">{threat.id}</span>
                    <span className="text-xs text-muted-foreground border border-border rounded px-1.5 py-px">{threat.type}</span>
                    {threat.mitre !== "-" && (
                      <span className="text-xs text-info font-mono">{threat.mitre}</span>
                    )}
                    {threat.resolved && <span className="badge-safe text-[10px] rounded px-1.5 py-px">Resolved</span>}
                  </div>
                  <p className="text-sm text-foreground/80 mt-0.5 truncate">{threat.desc}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span>Target: <span className="font-mono text-foreground/60">{threat.target}</span></span>
                    {threat.actor !== "Unknown" && <span>Actor: <span className="text-critical">{threat.actor}</span></span>}
                    {threat.iocs > 0 && <span>{threat.iocs} IOCs</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" aria-hidden="true" />{threat.time}
                  </span>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${expanded === threat.id ? "rotate-180" : ""}`} aria-hidden="true" />
                </div>
              </button>

              {expanded === threat.id && (
                <MotionDiv
                  id={`threat-${threat.id}-details`}
                  initial={{ height: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-border bg-surface-2/50 px-5 py-4"
                >
                  <div className="grid grid-cols-4 gap-4 mb-4 text-xs">
                    <div><div className="text-muted-foreground mb-1">Threat ID</div><div className="font-mono text-foreground">{threat.id}</div></div>
                    <div><div className="text-muted-foreground mb-1">MITRE Tactic</div><div className="font-mono text-info">{threat.mitre}</div></div>
                    <div><div className="text-muted-foreground mb-1">IOCs Linked</div><div className="font-mono text-foreground">{threat.iocs}</div></div>
                    <div><div className="text-muted-foreground mb-1">Source</div><div className="text-foreground">{threat.actor}</div></div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button className="rounded-lg bg-critical/10 border border-critical/20 px-3 py-1.5 text-xs font-medium text-critical hover:bg-critical/20 transition-colors">
                      Assign to analyst
                    </button>
                    <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-3 transition-colors">
                      Run playbook
                    </button>
                    <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-3 transition-colors">
                      Mark resolved
                    </button>
                    <button className="ml-auto inline-flex items-center gap-1 min-h-6 px-2 py-1 text-xs text-info hover:underline">
                      Full report <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                </MotionDiv>
              )}
            </MotionDiv>
          ))}
        </div>
      </div>

      {/* Feed — mobile */}
      <div className="rounded-xl border border-border bg-surface-1 overflow-hidden sm:hidden divide-y divide-border">
        {visible.map((threat, i) => (
          <MotionDiv
            key={threat.id}
            initial={{ y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i < 3 ? i * 0.04 : 0 }}
            className={`transition-colors ${threat.resolved ? "opacity-50" : ""}`}
          >
            <button
              type="button"
              onClick={() => setExpanded(expanded === threat.id ? null : threat.id)}
              aria-expanded={expanded === threat.id}
              aria-controls={`threat-m-${threat.id}-details`}
              className="w-full text-left px-3 py-3 hover:bg-surface-2/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-accent)] focus-visible:bg-surface-2/60 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`${SEV_BADGE[threat.sev]} text-[10px] rounded px-1.5 py-0.5 font-mono font-semibold`}>
                    {threat.sev}
                  </span>
                  <span className="text-xs text-muted-foreground border border-border rounded px-1.5 py-px">{threat.type}</span>
                  {threat.resolved && <span className="badge-safe text-[10px] rounded px-1.5 py-px">Resolved</span>}
                </div>
                <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                  <Clock className="h-3 w-3" aria-hidden="true" />{threat.time}
                </span>
              </div>
              <p className="text-sm text-foreground/80 line-clamp-2">{threat.desc}</p>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <span className="font-mono">{threat.id}</span>
                {threat.mitre !== "-" && <span className="text-info font-mono">{threat.mitre}</span>}
                <span className="truncate">→ {threat.target}</span>
                {threat.iocs > 0 && <span className="shrink-0">{threat.iocs} IOCs</span>}
              </div>
            </button>

            {expanded === threat.id && (
              <MotionDiv
                id={`threat-m-${threat.id}-details`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-border bg-surface-2/50 px-3 py-3 space-y-3"
              >
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div><div className="text-muted-foreground mb-1">MITRE</div><div className="font-mono text-info">{threat.mitre}</div></div>
                  <div><div className="text-muted-foreground mb-1">Source</div><div className="text-foreground">{threat.actor}</div></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button className="rounded-lg bg-critical/10 border border-critical/20 px-3 py-1.5 text-xs font-medium text-critical">Assign</button>
                  <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium">Playbook</button>
                  <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium">Resolve</button>
                </div>
              </MotionDiv>
            )}
          </MotionDiv>
        ))}
      </div>
    </div>
  );
}

