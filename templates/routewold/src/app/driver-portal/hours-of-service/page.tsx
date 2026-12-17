import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { HOURS_OF_SERVICE, DRIVERS } from "@/lib/mock-data";
import { Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Hours of Service: Driver Portal",
  description: "Track driving hours, on-duty time, and rest periods for compliance.",
};

export default function HoursOfServicePage() {
  const myRecords = HOURS_OF_SERVICE.filter((h) => h.driverId === "d1");
  const today = myRecords.find((h) => h.date === "2025-06-15");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-3xl)" }}>Hours of Service</h1>
        <p className="text-sm text-[var(--text-tertiary)] mt-0.5">EU/UK tachograph compliance</p>
      </div>

      {/* Today's HOS */}
      {today && (
        <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-base)" }}>Today</h2>
            <Badge variant={today.status === "compliant" ? "success" : today.status === "warning" ? "warning" : "destructive"}>
              {today.status}
            </Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[var(--text-secondary)]">Driving Hours</span>
                <span className="font-mono text-[var(--text-tertiary)]">{today.drivingHours}h / {today.maxDrivingHours}h</span>
              </div>
              <Progress
                value={(today.drivingHours / today.maxDrivingHours) * 100}
                variant={today.drivingHours > today.maxDrivingHours * 0.9 ? "warning" : "blue"}
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[var(--text-secondary)]">On-Duty Hours</span>
                <span className="font-mono text-[var(--text-tertiary)]">{today.onDutyHours}h / {today.maxOnDutyHours}h</span>
              </div>
              <Progress
                value={(today.onDutyHours / today.maxOnDutyHours) * 100}
                variant={today.onDutyHours > today.maxOnDutyHours * 0.9 ? "warning" : "default"}
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[var(--text-secondary)]">Rest Hours</span>
                <span className="font-mono text-[var(--text-tertiary)]">{today.restHours}h</span>
              </div>
              <Progress value={Math.min((today.restHours / 11) * 100, 100)} variant="default" />
              <p className="text-xs text-[var(--text-tertiary)] mt-1">Minimum 11h required</p>
            </div>
          </div>
        </div>
      )}

      {/* All drivers HOS (for context) */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center gap-2">
          <Clock className="size-4 text-[var(--accent-text)]" aria-hidden="true" />
          <h2 className="font-semibold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-sm)" }}>All Records</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="dense-table w-full">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                {["Driver", "Date", "Driving", "On-Duty", "Rest", "Status"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {HOURS_OF_SERVICE.map((record, i) => {
                const driver = DRIVERS.find((d) => d.id === record.driverId);
                return (
                  <tr key={`${record.driverId}-${record.date}-${i}`} className="hover:bg-[var(--bg-elevated)] transition-colors">
                    <td className="px-4 py-3 text-[var(--text-primary)]">{driver?.name ?? record.driverId}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-tertiary)]">{record.date}</td>
                    <td className="px-4 py-3 font-mono text-xs">{record.drivingHours}h / {record.maxDrivingHours}h</td>
                    <td className="px-4 py-3 font-mono text-xs">{record.onDutyHours}h / {record.maxOnDutyHours}h</td>
                    <td className="px-4 py-3 font-mono text-xs">{record.restHours}h</td>
                    <td className="px-4 py-3">
                      <Badge variant={record.status === "compliant" ? "success" : record.status === "warning" ? "warning" : "destructive"}>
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
