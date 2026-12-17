"use client";

import Link from "next/link";
import { ArrowLeft, Plus, Wrench, AlertTriangle } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const MY_REQUESTS = [
  {
    id: "maint-001",
    title: "Water heater not working",
    description: "No hot water since yesterday morning. Heater is making clicking sounds.",
    priority: "high" as const,
    status: "in-progress" as const,
    dateSubmitted: "Jan 24, 2025",
    assignedTo: "Bay Plumbing Co.",
    lastUpdate: "Technician scheduled for Jan 27, 10:00 AM",
  },
  {
    id: "maint-006",
    title: "Front door lock sticking",
    description: "Deadbolt is very hard to turn. Lock may need replacement.",
    priority: "medium" as const,
    status: "open" as const,
    dateSubmitted: "Jan 25, 2025",
    lastUpdate: "Awaiting vendor assignment",
  },
];

const STATUS_VARIANT: Record<string, "destructive" | "warning" | "success"> = {
  open: "destructive",
  "in-progress": "warning",
  completed: "success",
};

export default function TenantMaintenancePage() {
  return (
    <DashboardShell
      heading="Maintenance Requests"
      description="Submit or track your maintenance requests"
      actions={
        <div className="flex items-center gap-2">
          <Link href="/tenant-portal/">
            <Button size="sm" variant="outline">
              <ArrowLeft size={14} aria-hidden="true" />
              Portal
            </Button>
          </Link>
          <Button size="sm">
            <Plus size={14} aria-hidden="true" />
            New request
          </Button>
        </div>
      }
    >
      {/* New request form */}
      <section
        aria-labelledby="new-request-heading"
        className="rounded-2xl border p-6 mb-8"
        style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
      >
        <h2 id="new-request-heading" className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>
          Submit a new request
        </h2>
        <form onSubmit={(e) => e.preventDefault()} className="space-y-3 max-w-lg">
          <input
            type="text"
            placeholder="Short description (e.g., Leaking faucet)"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
          />
          <textarea
            rows={3}
            placeholder="Provide additional details..."
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none resize-none"
            style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
          />
          <select
            aria-label="Priority"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
            defaultValue=""
          >
            <option value="" disabled>Select priority</option>
            <option value="low">Low: cosmetic or minor</option>
            <option value="medium">Medium: functional issue</option>
            <option value="high">High: safety or major system</option>
            <option value="emergency">Emergency: flooding, fire, no heat</option>
          </select>
          <Button type="submit">Submit request</Button>
        </form>
      </section>

      {/* Existing requests */}
      <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>
        Your requests
      </h2>
      <div className="space-y-3">
        {MY_REQUESTS.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border p-5"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                {r.priority === "high" ? (
                  <AlertTriangle size={14} style={{ color: "var(--status-danger)" }} aria-hidden="true" />
                ) : (
                  <Wrench size={14} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
                )}
                <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{r.title}</h3>
              </div>
              <Badge variant={STATUS_VARIANT[r.status]} className="capitalize text-xs shrink-0">
                {r.status.replace("-", " ")}
              </Badge>
            </div>
            <p className="text-sm mb-2" style={{ color: "var(--text-secondary)" }}>{r.description}</p>
            <div className="flex flex-wrap gap-3 text-xs" style={{ color: "var(--text-tertiary)" }}>
              <span>Submitted: {r.dateSubmitted}</span>
              {r.assignedTo && <span>Vendor: {r.assignedTo}</span>}
            </div>
            <p className="mt-2 text-xs font-medium" style={{ color: "var(--brand-accent-text)" }}>
              {r.lastUpdate}
            </p>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
