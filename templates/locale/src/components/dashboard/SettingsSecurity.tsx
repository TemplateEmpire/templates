"use client";

import { AUDIT_LOGS } from "./settings-data";

export function SettingsSecurity() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/5 bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
        <h2 className="mb-4 font-semibold text-(--text-primary)">Two-Factor Authentication</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-(--text-primary)">Authenticator app</p>
            <p className="text-xs text-(--text-tertiary)">Use an authenticator app for 2FA</p>
          </div>
          <span className="rounded-full bg-[var(--severity-success)]/10 px-3 py-1 text-xs font-medium text-[var(--severity-success)]">Enabled</span>
        </div>
      </div>
      <div className="rounded-2xl border border-white/5 bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
        <h2 className="mb-4 font-semibold text-(--text-primary)">Audit Log</h2>
        <div className="space-y-2">
          {AUDIT_LOGS.map((log) => (
            <div key={log.id} className="flex items-center gap-3 rounded-xl border border-white/5 bg-(--bg-elevated) px-4 py-3">
              <div className="flex-1">
                <p className="text-sm font-medium text-(--text-primary)">{log.action}</p>
                <p className="text-xs text-(--text-tertiary)">{log.detail}</p>
              </div>
              <span className="text-xs text-(--text-tertiary)">{log.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
