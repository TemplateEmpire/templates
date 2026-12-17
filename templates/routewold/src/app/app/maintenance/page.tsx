import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { MAINTENANCE_RECORDS, VEHICLES } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Maintenance",
  description: "Schedule and track vehicle maintenance across your fleet.",
};

export default function MaintenancePage() {
  const inProgress = MAINTENANCE_RECORDS.filter((m) => m.status === "in-progress").length;
  const scheduled = MAINTENANCE_RECORDS.filter((m) => m.status === "scheduled").length;
  const totalCost = MAINTENANCE_RECORDS.reduce((acc, m) => acc + m.costGBP, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-2xl)" }}>Maintenance</h1>
          <p className="text-sm text-[var(--text-tertiary)] mt-0.5">{MAINTENANCE_RECORDS.length} records</p>
        </div>
        <div className="flex gap-2">
          {inProgress > 0 && <Badge variant="orange">{inProgress} In Progress</Badge>}
          {scheduled > 0 && <Badge variant="blue">{scheduled} Scheduled</Badge>}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Records", value: MAINTENANCE_RECORDS.length },
          { label: "In Progress", value: inProgress },
          { label: "Scheduled", value: scheduled },
          { label: "Total Cost", value: `£${totalCost.toLocaleString("en-US")}` },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs text-[var(--text-tertiary)] mb-1">{label}</p>
            <p className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-2xl)" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Records table */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)]">
          <h2 className="font-semibold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-sm)" }}>Maintenance Records</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="dense-table w-full">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                {["Vehicle", "Type", "Description", "Mechanic", "Cost", "Date", "Next Due", "Status"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {MAINTENANCE_RECORDS.map((record) => {
                const vehicle = VEHICLES.find((v) => v.id === record.vehicleId);
                return (
                  <tr key={record.id} className="hover:bg-[var(--bg-elevated)] transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-primary)]">{vehicle?.identifier ?? record.vehicleId}</td>
                    <td className="px-4 py-3">
                      <Badge variant={record.type === "unscheduled" ? "orange" : record.type === "inspection" ? "default" : "blue"}>
                        {record.type}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{record.description}</td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">{record.mechanic}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-primary)]">{record.costGBP > 0 ? `£${record.costGBP}` : "-"}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-tertiary)] whitespace-nowrap">{formatDate(record.date)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-tertiary)] whitespace-nowrap">{record.nextDue || "-"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={record.status === "in-progress" ? "orange" : record.status === "scheduled" ? "blue" : "success"}>
                        {record.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
