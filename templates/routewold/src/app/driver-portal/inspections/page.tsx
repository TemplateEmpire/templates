import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { INSPECTION_REPORTS, VEHICLES, DRIVERS } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { CheckCircle2, XCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Inspections: Driver Portal",
  description: "View pre-trip and post-trip vehicle inspection reports.",
};

export default function InspectionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-3xl)" }}>Inspection Reports</h1>
        <p className="text-sm text-[var(--text-tertiary)] mt-0.5">{INSPECTION_REPORTS.length} reports filed</p>
      </div>

      <div className="space-y-5">
        {INSPECTION_REPORTS.map((report) => {
          const vehicle = VEHICLES.find((v) => v.id === report.vehicleId);
          const driver = DRIVERS.find((d) => d.id === report.driverId);
          const failedCount = report.items.filter((i) => !i.pass).length;

          return (
            <div key={report.id} className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`size-10 rounded-lg flex items-center justify-center ${
                    report.overallPass ? "bg-[var(--status-delivered-bg)]" : "bg-[var(--status-failed-bg)]"
                  }`}>
                    {report.overallPass ? (
                      <CheckCircle2 className="size-5 text-[var(--status-delivered-text)]" aria-hidden="true" />
                    ) : (
                      <XCircle className="size-5 text-[var(--status-failed-text)]" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {vehicle?.identifier ?? report.vehicleId} - {report.type === "pre-trip" ? "Pre-Trip" : "Post-Trip"} Inspection
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)]">
                      {driver?.name ?? report.driverId} · {formatDate(report.date)}
                    </p>
                  </div>
                </div>
                <Badge variant={report.overallPass ? "success" : "destructive"}>
                  {report.overallPass ? "PASS" : `${failedCount} FAIL`}
                </Badge>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                {report.items.map((item) => (
                  <div key={item.check} className="flex items-start gap-2.5">
                    {item.pass ? (
                      <CheckCircle2 className="size-4 text-[var(--status-delivered-text)] flex-shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="size-4 text-[var(--status-failed-text)] flex-shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div className="flex-1">
                      <p className={`text-sm ${item.pass ? "text-[var(--text-secondary)]" : "text-[var(--text-primary)] font-medium"}`}>
                        {item.check}
                      </p>
                      {item.note && (
                        <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{item.note}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
