"use client";

import { useState } from "react";
import { Upload, CheckCircle2, AlertTriangle, Clock, FileText, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

type Status = "complete" | "in-progress" | "pending" | "error";

interface PipelineStep {
  id: string;
  label: string;
  status: Status;
  detail: string;
  records?: number;
}

const PIPELINE: PipelineStep[] = [
  { id: "upload", label: "Upload", status: "complete", detail: "Q1 2025 utility data: 12 files", records: 2847 },
  { id: "parse", label: "Parse & Validate", status: "complete", detail: "2,847 rows parsed · 3 warnings", records: 2844 },
  { id: "assign", label: "Assign Emission Factors", status: "in-progress", detail: "DEFRA 2025 factors · 94% auto-matched", records: 2672 },
  { id: "review", label: "Review & Approve", status: "pending", detail: "Awaiting sustainability manager sign-off" },
  { id: "lock", label: "Lock Period", status: "pending", detail: "Immutable once locked for audit" },
];

const RECENT_IMPORTS = [
  { file: "utility-bills-q1-2025.csv", date: "Apr 8, 2025", rows: 1420, status: "complete" as Status },
  { file: "fleet-mileage-mar-2025.xlsx", date: "Apr 5, 2025", rows: 312, status: "complete" as Status },
  { file: "supplier-responses-batch-3.csv", date: "Apr 3, 2025", rows: 847, status: "complete" as Status },
  { file: "business-travel-q1.csv", date: "Apr 1, 2025", rows: 268, status: "error" as Status },
  { file: "refrigerant-logs-2025.xlsx", date: "Mar 28, 2025", rows: 56, status: "complete" as Status },
];

const STATUS_ICON: Record<Status, typeof CheckCircle2> = {
  complete: CheckCircle2,
  "in-progress": RefreshCw,
  pending: Clock,
  error: AlertTriangle,
};

const STATUS_COLOR: Record<Status, string> = {
  complete: "text-[color:var(--scope-1)]",
  "in-progress": "text-[color:var(--scope-2)] animate-spin",
  pending: "text-muted-foreground",
  error: "text-destructive",
};

export default function DataPipelinePage() {
  const [activeImport, setActiveImport] = useState<string | null>(null);

  const completedSteps = PIPELINE.filter((s) => s.status === "complete").length;
  const pct = Math.round((completedSteps / PIPELINE.length) * 100);

  return (
    <div className="space-y-6">
      {/* Progress overview */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Current Import Pipeline</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Q1 2025 Utility Data · Started Apr 8</p>
          </div>
          <span className="font-mono text-sm font-bold text-[color:var(--scope-1)]">{pct}% complete</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden mb-6">
          <div className="h-full rounded-full bg-[color:var(--scope-1)] transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>

        {/* Pipeline steps */}
        <div className="space-y-0">
          {PIPELINE.map((step, i) => {
            const Icon = STATUS_ICON[step.status];
            return (
              <div key={step.id} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div className={cn("flex h-8 w-8 items-center justify-center rounded-full border", step.status === "complete" ? "border-[color:var(--scope-1)] bg-[color:var(--scope-1)]/10" : step.status === "in-progress" ? "border-[color:var(--scope-2)] bg-[color:var(--scope-2)]/10" : "border-border bg-muted/30")}>
                    <Icon className={cn("h-4 w-4", STATUS_COLOR[step.status])} />
                  </div>
                  {i < PIPELINE.length - 1 && <div className={cn("w-px h-8 mt-1", step.status === "complete" ? "bg-[color:var(--scope-1)]/30" : "bg-border")} />}
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-center gap-2">
                    <span className={cn("text-sm font-medium", step.status === "complete" ? "text-foreground" : step.status === "in-progress" ? "text-foreground" : "text-muted-foreground")}>{step.label}</span>
                    {step.records && (
                      <span className="text-[10px] font-mono text-muted-foreground bg-muted rounded px-1.5 py-0.5">{step.records.toLocaleString("en-US")} rows</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{step.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent imports */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">Import History</h2>
          <button className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors">
            <Upload className="h-3 w-3" /> New Upload
          </button>
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="pb-3 font-medium">File</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium text-right">Rows</th>
                <th className="pb-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {RECENT_IMPORTS.map((imp) => {
                const expanded = activeImport === imp.file;
                const toggle = () => setActiveImport(expanded ? null : imp.file);
                return (
                <tr
                  key={imp.file}
                  tabIndex={0}
                  role="button"
                  aria-expanded={expanded}
                  aria-label={`Import ${imp.file}, ${imp.rows.toLocaleString("en-US")} rows, ${imp.status}`}
                  className="hover:bg-muted/30 focus-visible:outline-none focus-visible:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring transition-colors cursor-pointer"
                  onClick={toggle}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } }}
                >
                  <td className="py-3 flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="font-mono text-xs text-foreground">{imp.file}</span>
                  </td>
                  <td className="py-3 text-xs text-muted-foreground">{imp.date}</td>
                  <td className="py-3 text-xs font-mono text-foreground text-right">{imp.rows.toLocaleString("en-US")}</td>
                  <td className="py-3 text-right">
                    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium", imp.status === "complete" ? "bg-[color:var(--scope-1)]/10 text-[color:var(--scope-1)]" : "bg-destructive/10 text-destructive")}>
                      {imp.status === "complete" ? "Processed" : "Failed"}
                    </span>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden space-y-2">
          {RECENT_IMPORTS.map((imp) => (
            <div key={imp.file} className="rounded-lg border border-border p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-foreground truncate">{imp.file}</span>
                <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", imp.status === "complete" ? "bg-[color:var(--scope-1)]/10 text-[color:var(--scope-1)]" : "bg-destructive/10 text-destructive")}>
                  {imp.status === "complete" ? "OK" : "Fail"}
                </span>
              </div>
              <div className="flex gap-3 text-[10px] text-muted-foreground">
                <span>{imp.date}</span>
                <span>{imp.rows} rows</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
