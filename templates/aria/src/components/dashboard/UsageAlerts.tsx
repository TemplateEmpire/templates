"use client";

import { useState } from "react";

import { AlertTriangle } from "lucide-react";
import { ALERTS } from "@/components/dashboard/usage-data";

export function UsageAlerts() {
  const [alerts, setAlerts] = useState(() =>
    Object.fromEntries(ALERTS.map((a) => [a.id, a.enabled]))
  );

  return (
    <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-(--text-primary)">Usage Alerts</h2>
          <p className="text-xs text-(--text-tertiary)">Get notified when thresholds are reached</p>
        </div>
        <button type="button" className="min-h-11 rounded-xl border border-(--glass-10) px-3 py-1.5 text-xs font-medium text-(--text-secondary) hover:border-(--glass-20)">
          Add Alert
        </button>
      </div>
      <div className="space-y-3">
        {ALERTS.map((alert) => (
          <div key={alert.id} className="flex items-center gap-3 rounded-xl border border-(--glass-5) bg-(--bg-elevated) p-3">
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              alert.triggered ? "bg-severity-warning/10 text-severity-warning" : "bg-(--glass-5) text-(--text-tertiary)"
            }`}>
              <AlertTriangle className="h-3.5 w-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-(--text-primary)">{alert.label}</p>
                {alert.triggered && (
                  <span className="rounded-md bg-severity-warning/10 px-1.5 py-0.5 text-xs font-medium text-severity-warning">Triggered</span>
                )}
              </div>
              <p className="text-xs text-(--text-tertiary)">{alert.threshold}</p>
            </div>
            <button
              type="button"
              onClick={() => setAlerts((prev) => ({ ...prev, [alert.id]: !prev[alert.id] }))}
              role="switch"
              aria-checked={alerts[alert.id]}
              aria-label={`Toggle alert: ${alert.label}`}
              className="relative flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
            >
              <span className={`relative h-6 w-11 rounded-full transition-colors ${
                alerts[alert.id] ? "bg-(--brand-accent)" : "bg-(--glass-10)"
              }`} aria-hidden="true">
                <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-(--toggle-knob) transition-transform ${
                  alerts[alert.id] ? "translate-x-5" : "translate-x-0"
                }`} />
              </span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
