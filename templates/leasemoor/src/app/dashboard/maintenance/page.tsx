import type { Metadata } from "next";
import { Plus, Wrench, AlertTriangle } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MAINTENANCE_REQUESTS } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Maintenance Requests",
  description: "Track and manage maintenance requests across your portfolio.",
};

const PRIORITY_VARIANT: Record<string, "destructive" | "warning" | "info" | "muted"> = {
  emergency: "destructive",
  high: "destructive",
  medium: "warning",
  low: "muted",
};

const STATUS_VARIANT: Record<string, "destructive" | "warning" | "info" | "success" | "muted"> = {
  open: "destructive",
  "in-progress": "warning",
  scheduled: "info",
  completed: "success",
};

export default function MaintenancePage() {
  const open = MAINTENANCE_REQUESTS.filter((r) => r.status === "open").length;
  const inProgress = MAINTENANCE_REQUESTS.filter((r) => r.status === "in-progress").length;
  const totalCost = MAINTENANCE_REQUESTS.reduce((sum, r) => sum + (r.estimatedCost ?? 0), 0);

  return (
    <DashboardShell
      heading="Maintenance Requests"
      description={`${MAINTENANCE_REQUESTS.length} requests: ${open} open, ${inProgress} in progress`}
      actions={
        <Button size="sm">
          <Plus size={14} aria-hidden="true" />
          New request
        </Button>
      }
    >
      {/* Summary */}
      <div className="flex flex-wrap gap-3 mb-6">
        {[
          { label: "Total requests", value: MAINTENANCE_REQUESTS.length, color: "var(--text-primary)" },
          { label: "Open", value: open, color: "var(--status-danger)" },
          { label: "In progress", value: inProgress, color: "var(--status-pending-text)" },
          { label: "Est. total cost", value: formatCurrency(totalCost), color: "var(--brand-accent-text)" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="flex items-center gap-2 rounded-xl border px-4 py-2"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <span className="font-display text-xl font-bold" style={{ color }}>{value}</span>
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Request cards */}
      <div className="space-y-3">
        {MAINTENANCE_REQUESTS.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border p-5"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-2">
                {r.priority === "high" || r.priority === "emergency" ? (
                  <AlertTriangle size={14} style={{ color: "var(--status-danger)" }} aria-hidden="true" />
                ) : (
                  <Wrench size={14} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
                )}
                <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {r.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant={PRIORITY_VARIANT[r.priority]} className="capitalize text-xs">
                  {r.priority}
                </Badge>
                <Badge variant={STATUS_VARIANT[r.status]} className="capitalize text-xs">
                  {r.status.replace("-", " ")}
                </Badge>
              </div>
            </div>
            <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>
              {r.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: "var(--text-tertiary)" }}>
              <span>{r.propertyAddress}, Unit {r.unit}</span>
              <span>Tenant: {r.tenantName}</span>
              <span>Submitted: {r.dateSubmitted}</span>
              {r.assignedTo && <span>Assigned: {r.assignedTo}</span>}
              {r.estimatedCost && (
                <span style={{ color: "var(--brand-accent-text)" }}>
                  Est. {formatCurrency(r.estimatedCost)}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
