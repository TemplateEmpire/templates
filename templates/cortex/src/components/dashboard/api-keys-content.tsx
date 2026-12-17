import { Key, Plus, Copy, Trash2 } from "lucide-react";
import { apiKeys } from "@/lib/mock-data-extended";
import { Badge } from "@/components/ui/badge";

export function ApiKeysContent() {
  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">API Keys</h1>
          <p className="text-sm text-(--text-secondary) mt-1.5">
            Manage authentication keys for the Cortex API.
          </p>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-xs font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Create key
        </button>
      </div>

      {/* Keys Table */}
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-(--border-default)">
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Name</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Key</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Permissions</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Usage Today</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Last Used</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Status</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Actions</th>
              </tr>
            </thead>
            <tbody>
              {apiKeys.map(({ id, name, prefix, permissions, requestsToday, rateLimit, lastUsed, status }, i) => (
                <tr
                  key={id}
                  className="border-b border-(--border-default) last:border-b-0 animate-fade-up"
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Key className="w-3.5 h-3.5 text-(--brand-violet)" aria-hidden="true" />
                      <span className="text-sm font-semibold text-(--text-primary)">{name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-mono text-(--text-secondary) bg-(--bg-elevated) px-2 py-0.5 rounded">
                      {prefix}...
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {permissions.map((perm) => (
                        <span key={perm} className="text-[9px] font-mono text-(--text-tertiary) bg-(--bg-elevated) px-1.5 py-0.5 rounded">
                          {perm}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <span className="text-xs font-mono text-(--text-primary)">{requestsToday.toLocaleString("en-US")}</span>
                      <span className="text-[9px] text-(--text-tertiary)"> / {rateLimit.toLocaleString("en-US")}</span>
                    </div>
                    <div className="mt-1 h-1 w-20 bg-(--bg-elevated) rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-(--brand-violet)"
                        style={{ width: `${Math.min((requestsToday / rateLimit) * 100, 100)}%` }}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-(--text-secondary)">{lastUsed}</td>
                  <td className="px-4 py-3">
                    <Badge variant={status === "active" ? "running" : "idle"}>
                      {status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button type="button" title="Copy key" aria-label="Copy key" className="inline-flex size-7 items-center justify-center rounded-md text-(--text-tertiary) hover:text-(--text-primary) transition-colors">
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" title="Revoke key" aria-label="Revoke key" className="inline-flex size-7 items-center justify-center rounded-md text-(--text-tertiary) hover:text-(--status-error) transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
