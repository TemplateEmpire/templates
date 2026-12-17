"use client";

import { MotionDiv } from "@/lib/motion";
import { Kanban, Plus } from "lucide-react";
import { useState } from "react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
type Column = "new" | "investigating" | "contained" | "resolved";

interface Alert {
  id:       string;
  sev:      Severity;
  title:    string;
  source:   string;
  assignee: string;
  time:     string;
  iocs:     number;
}

const INITIAL_COLUMNS: Record<Column, Alert[]> = {
  new: [
    { id:"ALT-4821", sev:"CRITICAL", title:"Ransomware pre-cursor on Finance-DC-01", source:"EDR",     assignee:"-",        time:"2m",  iocs:14 },
    { id:"ALT-4820", sev:"CRITICAL", title:"Nation-state C2 beaconing from 10.0.1.47", source:"Network", assignee:"-",        time:"7m",  iocs:7  },
    { id:"ALT-4818", sev:"MEDIUM",   title:"Failed MFA × 12: admin@example.com",    source:"Identity",assignee:"-",        time:"18m", iocs:0  },
  ],
  investigating: [
    { id:"ALT-4819", sev:"HIGH",   title:"Unusual S3 bulk read: 4.2 GB exfil",   source:"Cloud",   assignee:"s.reed",   time:"12m", iocs:5  },
    { id:"ALT-4817", sev:"MEDIUM", title:"Outbound C2 connection: port 4444",     source:"Firewall",assignee:"j.admin",  time:"23m", iocs:2  },
  ],
  contained: [
    { id:"ALT-4816", sev:"HIGH",   title:"SMB relay attack on WIN-AD-PROD",        source:"Network", assignee:"j.admin",  time:"34m", iocs:3  },
    { id:"ALT-4815", sev:"MEDIUM", title:"Phishing BEC campaign: HR team",        source:"Email",   assignee:"s.reed",   time:"41m", iocs:4  },
  ],
  resolved: [
    { id:"ALT-4814", sev:"LOW",    title:"Port scan: TOR exit node",              source:"Firewall",assignee:"j.doe",    time:"1h",  iocs:1  },
    { id:"ALT-4813", sev:"MEDIUM", title:"Insider threat: prod secrets access",   source:"Cloud",   assignee:"m.chen",   time:"2h",  iocs:0  },
    { id:"ALT-4812", sev:"HIGH",   title:"CVE-DEMO-0001 exploit attempt",         source:"EDR",     assignee:"d.lee",    time:"3h",  iocs:2  },
  ],
};

const COLUMN_CONFIG: Record<Column, { label: string; color: string; dot: string }> = {
  new:           { label: "New",           color: "border-critical/30", dot: "bg-critical"  },
  investigating: { label: "Investigating", color: "border-warning/30",  dot: "bg-warning"   },
  contained:     { label: "Contained",     color: "border-info/30",     dot: "bg-info"      },
  resolved:      { label: "Resolved",      color: "border-safe/30",     dot: "bg-safe"      },
};

import { SEV_BADGE } from "@/lib/severity";
import { AlertDetailDrawer } from "@/components/dashboard/alert-detail-drawer";

export default function TriagePage() {
  const [columns, setColumns] = useState(INITIAL_COLUMNS);
  const [dragging, setDragging] = useState<{ alert: Alert; from: Column } | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  function handleDrop(to: Column) {
    if (!dragging || dragging.from === to) return;
    setColumns((prev) => {
      const next = { ...prev };
      next[dragging.from] = next[dragging.from].filter((a) => a.id !== dragging.alert.id);
      next[to] = [dragging.alert, ...next[to]];
      return next;
    });
    setDragging(null);
  }

  function findColumnOf(alert: Alert): Column | undefined {
    return (Object.keys(columns) as Column[]).find((col) => columns[col].some((a) => a.id === alert.id));
  }

  function moveSelectedAlertTo(to: Column) {
    if (!selectedAlert) return;
    const from = findColumnOf(selectedAlert);
    if (!from || from === to) return;
    setColumns((prev) => {
      const next = { ...prev };
      next[from] = next[from].filter((a) => a.id !== selectedAlert.id);
      next[to] = [selectedAlert, ...next[to]];
      return next;
    });
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Kanban className="h-5 w-5 text-warning" />
            Alert Triage
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Drag alerts between columns to update status</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-critical/10 border border-critical/20 px-4 py-2 text-sm text-critical hover:bg-critical/15 transition-colors">
          <Plus className="h-4 w-4" />
          New Alert
        </button>
      </div>

      {/* Kanban board */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 min-h-[500px]">
        {(Object.entries(COLUMN_CONFIG) as [Column, typeof COLUMN_CONFIG[Column]][]).map(([colId, cfg]) => (
          <div
            key={colId}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(colId)}
            className={`rounded-xl border ${cfg.color} bg-surface-1 flex flex-col`}
          >
            {/* Column header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${cfg.dot}`} />
                <span className="text-sm font-medium">{cfg.label}</span>
              </div>
              <span className="text-xs font-mono text-muted-foreground">{columns[colId].length}</span>
            </div>

            {/* Cards */}
            <div className="flex-1 p-2 space-y-2 overflow-y-auto">
              {columns[colId].map((alert, i) => (
                <MotionDiv
                  key={alert.id}
                  initial={{ y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  viewport={{ once: true }}
                  draggable
                  role="button"
                  tabIndex={0}
                  onDragStart={() => setDragging({ alert, from: colId })}
                  onDragEnd={() => setDragging(null)}
                  onClick={() => setSelectedAlert(alert)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedAlert(alert);
                    }
                  }}
                  className="rounded-lg border border-border bg-surface-2 p-3 cursor-grab active:cursor-grabbing hover:border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] transition-all select-none"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`${SEV_BADGE[alert.sev]} text-[10px] rounded px-1.5 py-0.5 font-mono font-semibold`}>
                      {alert.sev}
                    </span>
                    <span className="sr-only"> alert, </span>
                    <span className="text-[10px] font-mono text-muted-foreground">{alert.time} ago</span>
                  </div>
                  <p className="text-xs text-foreground/85 leading-snug mb-2">{alert.title}</p>
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                    <span className="border border-border rounded px-1.5 py-px">{alert.source}</span>
                    <span>{alert.assignee !== "-" ? `@${alert.assignee}` : "Unassigned"}</span>
                  </div>
                  {alert.iocs > 0 && (
                    <div className="mt-2 text-[10px] text-critical font-mono">{alert.iocs} IOCs</div>
                  )}
                  <span className="sr-only">. Press Enter to open details. Drag, or use the Status selector inside the drawer, to move between columns.</span>
                </MotionDiv>
              ))}

              {columns[colId].length === 0 && (
                <div className="flex items-center justify-center h-24 text-xs text-muted-foreground border border-dashed border-border rounded-lg">
                  Drop alerts here
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Alert detail drawer — slides in from right, 70% width */}
      <AlertDetailDrawer
        alert={selectedAlert}
        onClose={() => setSelectedAlert(null)}
        currentColumn={selectedAlert ? findColumnOf(selectedAlert) : undefined}
        onMove={moveSelectedAlertTo}
      />
    </div>
  );
}

