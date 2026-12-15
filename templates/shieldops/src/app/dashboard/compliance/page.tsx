"use client";

import { MotionDiv } from "@/lib/motion";
import { CheckSquare, ChevronRight, Download, RefreshCw, ExternalLink } from "lucide-react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

interface Control {
  id:       string;
  category: string;
  name:     string;
  status:   "pass" | "fail" | "partial" | "pending";
  evidence: number;
  last:     string;
  owner:    string;
}

const SOC2_CONTROLS: Control[] = [
  { id:"CC1.1", category:"CC1: COSO",        name:"Demonstrates commitment to integrity and ethical values",       status:"pass",    evidence:4,  last:"Mar 1",  owner:"a.petrov" },
  { id:"CC2.1", category:"CC2: Communication",name:"Communicates internally about objectives and responsibilities", status:"pass",    evidence:6,  last:"Feb 28", owner:"a.petrov" },
  { id:"CC3.1", category:"CC3: Risk Assess.", name:"Specifies suitable objectives to identify and assess risk",    status:"pass",    evidence:3,  last:"Feb 27", owner:"m.chen"   },
  { id:"CC6.1", category:"CC6: Logical Access",name:"Implements logical access security measures",                  status:"pass",    evidence:12, last:"Mar 2",  owner:"j.admin"  },
  { id:"CC6.2", category:"CC6: Logical Access",name:"Prior to issuing system credentials, entity registers users",  status:"pass",    evidence:8,  last:"Mar 1",  owner:"j.admin"  },
  { id:"CC6.3", category:"CC6: Logical Access",name:"Removes access when no longer required",                       status:"partial", evidence:2,  last:"Feb 20", owner:"d.lee"    },
  { id:"CC7.1", category:"CC7: System Ops.",  name:"Detects and monitors for new vulnerabilities",                 status:"pass",    evidence:9,  last:"Mar 2",  owner:"s.reed"   },
  { id:"CC7.2", category:"CC7: System Ops.",  name:"Monitors system components for anomalous behaviour",           status:"pass",    evidence:15, last:"Mar 2",  owner:"s.reed"   },
  { id:"CC8.1", category:"CC8: Change Mgmt.", name:"Authorises, designs, develops, and implements changes",        status:"partial", evidence:1,  last:"Feb 15", owner:"p.nair"   },
  { id:"CC9.1", category:"CC9: Risk Mitigation","name":"Identifies, selects, and develops risk mitigation activities", status:"pass",  evidence:5,  last:"Feb 28", owner:"m.chen"   },
  { id:"A1.1",  category:"A1: Availability",  name:"Current processing capacity and usage managed to meet demands",status:"pass",    evidence:7,  last:"Mar 1",  owner:"p.nair"   },
  { id:"PI1.1", category:"PI1: Processing Int.","name":"Prepares and processes data to meet entity objectives",      status:"fail",   evidence:0,  last:"-",      owner:"unassigned" },
];

const STATUS_STYLE = {
  pass:    { badge: "badge-safe",     label: "Pass",    bar: "bg-safe"     },
  partial: { badge: "badge-medium",   label: "Partial", bar: "bg-warning"  },
  fail:    { badge: "badge-critical", label: "Fail",    bar: "bg-critical" },
  pending: { badge: "badge-low",      label: "Pending", bar: "bg-info"     },
};

const FRAMEWORKS = [
  { name: "SOC 2 Type II",   score: 92, controls: 12, passed: 10, partial: 2, failed: 1 },
  { name: "ISO 27001",        score: 87, controls: 14, passed: 11, partial: 2, failed: 1 },
  { name: "HIPAA",            score: 78, controls: 9,  passed: 6,  partial: 2, failed: 1 },
  { name: "PCI-DSS",          score: 95, controls: 8,  passed: 8,  partial: 0, failed: 0 },
];

export default function CompliancePage() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-safe" />
            Compliance Tracker
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Continuous compliance monitoring · Next audit: Apr 15</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface-2 transition-colors">
            <RefreshCw className="h-4 w-4" />
            Re-evaluate
          </button>
          <button className="flex items-center gap-2 rounded-lg bg-safe/10 border border-safe/20 px-4 py-2 text-sm text-safe hover:bg-safe/15 transition-colors">
            <Download className="h-4 w-4" />
            Audit Report
          </button>
        </div>
      </div>

      {/* Framework overview cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FRAMEWORKS.map((fw, i) => (
          <MotionDiv
            key={fw.name}
            whileInView={{ opacity: 1, y: 0 }}
            initial={{ y: 16 }}
            transition={{ delay: i * 0.06 }}
            viewport={{ once: true }}
            className="rounded-xl border border-border bg-surface-1 p-5"
          >
            <div className="text-sm font-semibold mb-1">{fw.name}</div>
            <div className={`text-3xl font-bold font-mono mb-3 ${fw.score >= 90 ? "text-safe" : fw.score >= 75 ? "text-warning" : "text-critical"}`}>
              {fw.score}%
            </div>
            {/* Score bar */}
            <div className="h-1.5 rounded-full bg-surface-3 mb-3 overflow-hidden">
              <MotionDiv
                whileInView={{ width: `${fw.score}%` }}
                initial={{ width: "0%" }}
                transition={{ duration: 0.9, ease: "easeOut", delay: i * 0.06 }}
                viewport={{ once: true }}
                className={`h-full rounded-full ${fw.score >= 90 ? "bg-safe" : fw.score >= 75 ? "bg-warning" : "bg-critical"}`}
              />
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono">
              <span className="text-safe">{fw.passed}✓</span>
              {fw.partial > 0 && <span className="text-warning">{fw.partial}~</span>}
              {fw.failed > 0 && <span className="text-critical">{fw.failed}✗</span>}
              <span>/ {fw.controls} controls</span>
            </div>
          </MotionDiv>
        ))}
      </div>

      {/* SOC2 control matrix */}
      <div className="rounded-xl border border-border bg-surface-1 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
          <h2 className="text-sm font-semibold">SOC 2 Type II: Control Matrix</h2>
          <button className="inline-flex items-center gap-1 min-h-6 px-2 py-1 text-xs text-info hover:underline">
            Full framework <ExternalLink className="h-3 w-3" />
          </button>
        </div>
        <div className="overflow-x-auto hidden md:block">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left px-5 py-3 font-medium">Control ID</th>
                <th className="text-left px-5 py-3 font-medium">Name</th>
                <th className="text-left px-5 py-3 font-medium">Status</th>
                <th className="text-left px-5 py-3 font-medium">Evidence</th>
                <th className="text-left px-5 py-3 font-medium">Owner</th>
                <th className="text-left px-5 py-3 font-medium">Last Reviewed</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SOC2_CONTROLS.map((ctrl, i) => {
                const s = STATUS_STYLE[ctrl.status];
                return (
                  <tr
                    key={ctrl.id}
                    className="hover:bg-surface-2/40 transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3">
                      <span className="font-mono text-xs text-info">{ctrl.id}</span>
                    </td>
                    <td className="px-5 py-3 text-xs text-foreground/80 max-w-[280px]">
                      <div className="truncate">{ctrl.name}</div>
                      <div className="text-muted-foreground text-[10px]">{ctrl.category}</div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`${s.badge} text-[10px] rounded px-1.5 py-0.5 font-mono`}>{s.label}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-surface-3 overflow-hidden">
                          <MotionDiv
                            whileInView={{ width: ctrl.evidence > 0 ? "100%" : "0%" }}
                            initial={{ width: "0%" }}
                            transition={{ duration: 0.5, delay: i * 0.03 }}
                            viewport={{ once: true }}
                            className={`h-full rounded-full ${s.bar} opacity-60`}
                          />
                        </div>
                        <span className="text-xs font-mono text-muted-foreground">{ctrl.evidence}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground font-mono">{ctrl.owner}</td>
                    <td className="px-5 py-3 text-xs text-muted-foreground font-mono">{ctrl.last}</td>
                    <td className="px-5 py-3">
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-border">
              {SOC2_CONTROLS.map((ctrl) => {
                const s = STATUS_STYLE[ctrl.status];
                return (
                  <div key={ctrl.id} className="px-4 py-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-info">{ctrl.id}</span>
                      <span className={`${s.badge} text-[10px] rounded px-1.5 py-0.5 font-mono`}>{s.label}</span>
                    </div>
                    <div className="text-xs text-foreground/80">{ctrl.name}</div>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>{ctrl.category}</span>
                      <span className="font-mono">{ctrl.owner} · {ctrl.last}</span>
                    </div>
                  </div>
                );
              })}
            </div>
      </div>
    </div>
  );
}

