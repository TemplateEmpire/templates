import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { ALERTS } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { AlertTriangle, Info, AlertCircle, Check } from "lucide-react";

export const metadata: Metadata = {
  title: "Alerts",
  description: "View and manage fleet alerts, warnings, and notifications.",
};

const SEVERITY_CONFIG = {
  critical: { icon: AlertTriangle, badgeVariant: "destructive" as const, borderClass: "border-[var(--alert-critical)]/30" },
  warning: { icon: AlertCircle, badgeVariant: "warning" as const, borderClass: "border-[var(--alert-warning)]/30" },
  info: { icon: Info, badgeVariant: "blue" as const, borderClass: "border-[var(--alert-info)]/30" },
};

export default function AlertsPage() {
  const unacknowledged = ALERTS.filter((a) => !a.acknowledged).length;
  const critical = ALERTS.filter((a) => a.severity === "critical" && !a.acknowledged).length;

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Alerts"
        description={`${ALERTS.length} total alerts`}
        aside={
          <div className="flex gap-2">
            {critical > 0 && <Badge variant="destructive">{critical} Critical</Badge>}
            <Badge variant="orange">{unacknowledged} Unacknowledged</Badge>
          </div>
        }
      />

      {/* Alert list */}
      <div className="space-y-3">
        {ALERTS.map((alert) => {
          const config = SEVERITY_CONFIG[alert.severity];
          const SeverityIcon = config.icon;
          return (
            <div key={alert.id} className={`rounded-xl border ${config.borderClass} bg-[var(--bg-surface)] p-5 ${alert.acknowledged ? "border-dashed" : ""}`}>
              <div className="flex items-start gap-3">
                <div className={`size-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  alert.severity === "critical" ? "bg-[var(--status-failed-bg)]" :
                  alert.severity === "warning" ? "bg-[var(--status-delayed-bg)]" :
                  "bg-[var(--accent-subtle)]"
                }`}>
                  <SeverityIcon className={`size-4 ${
                    alert.severity === "critical" ? "text-[var(--alert-critical)]" :
                    alert.severity === "warning" ? "text-[var(--alert-warning)]" :
                    "text-[var(--alert-info)]"
                  }`} aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={config.badgeVariant} className="text-xs">{alert.severity}</Badge>
                    <Badge variant="outline" className="text-xs uppercase">{alert.type}</Badge>
                    {alert.acknowledged && (
                      <span className="flex items-center gap-1 text-xs text-[var(--stock-healthy)]">
                        <Check className="size-3" aria-hidden="true" /> Acknowledged
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[var(--text-primary)]">{alert.message}</p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-1 font-mono">{formatDate(alert.timestamp)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
