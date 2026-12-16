"use client";

import { Plus, Webhook } from "lucide-react";
import { INTEGRATIONS } from "./settings-data";

export function SettingsIntegrations() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-tint/5 bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
        <h2 className="mb-1 font-semibold text-(--text-primary)">Connected Apps</h2>
        <p className="mb-4 text-xs text-(--text-tertiary)">Connect third-party services to enhance your workflow.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {INTEGRATIONS.map((intg) => (
            <div key={intg.id} className="rounded-xl border border-tint/5 bg-(--bg-elevated) p-4">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-tint/5">
                  <intg.icon className="h-5 w-5" style={{ color: intg.color }} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-(--text-primary)">{intg.name}</p>
                  <p className="text-xs text-(--text-tertiary)">{intg.desc}</p>
                </div>
              </div>
              <button
                type="button"
                className={`w-full rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  intg.connected
                    ? "[border:1px_solid_color-mix(in_srgb,var(--severity-success)_20%,transparent)] [background:color-mix(in_srgb,var(--severity-success)_8%,transparent)] text-[var(--severity-success)]"
                    : "border border-tint/10 text-(--text-secondary) hover:border-tint/20"
                }`}
              >
                {intg.connected ? "Connected" : "Connect"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-tint/5 bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-(--text-primary)">Webhooks</h2>
            <p className="text-xs text-(--text-tertiary)">Receive HTTP callbacks for events.</p>
          </div>
          <button type="button" className="flex items-center gap-1.5 rounded-xl bg-(--brand-accent) px-3 py-2 text-xs font-medium text-(--on-accent) hover:bg-(--brand-accent-hover)">
            <Plus className="h-3.5 w-3.5" /> Add Webhook
          </button>
        </div>
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-tint/10 py-8 text-center">
          <Webhook className="h-8 w-8 text-(--text-tertiary)" />
          <p className="text-sm text-(--text-tertiary)">No webhooks configured</p>
          <p className="text-xs text-(--text-tertiary)">Add a webhook to receive events via HTTP POST</p>
        </div>
      </div>
    </div>
  );
}
