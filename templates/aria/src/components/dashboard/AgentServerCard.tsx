"use client";

import { Server, Wrench, AlertCircle, Power, PowerOff, RefreshCw, Trash2 } from "lucide-react";
import {
  type McpServer,
  getServerBorderClass,
  getStatusIndicatorClass,
  getStatusIconClass,
  getStatusBadgeClass,
} from "@/components/dashboard/agents-data";

interface AgentServerCardProps {
  server: McpServer;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

export function AgentServerCard({ server, onToggle, onRemove }: AgentServerCardProps) {
  return (
    <div className={`group rounded-2xl border bg-(--bg-surface) p-4 sm:p-5 transition-colors ${getServerBorderClass(server.status)}`}>
      <div className="flex items-start gap-3 sm:gap-4">
        {/* Status indicator */}
        <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${getStatusIndicatorClass(server.status)}`}>
          <Server className={`h-5 w-5 ${getStatusIconClass(server.status)}`} />
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h2 className="text-sm font-semibold text-(--text-primary)">{server.name}</h2>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getStatusBadgeClass(server.status)}`}>
              {server.status}
            </span>
            <span className="rounded border border-(--glass-10) px-1.5 py-0.5 font-mono text-xs text-(--text-secondary)">
              {server.transport}
            </span>
          </div>
          <p className="mt-0.5 truncate font-mono text-xs text-(--text-tertiary)">{server.url}</p>
          <div className="mt-2 flex items-center justify-between gap-4 text-xs text-(--text-tertiary)">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Wrench className="h-3 w-3" />
                {server.tools} tools
              </span>
              <span>Last ping: {server.lastPing}</span>
            </div>
            {/* Mobile actions, inline at bottom */}
            <div className="flex items-center gap-0.5 sm:hidden">
              <button
                type="button"
                onClick={() => onToggle(server.id)}
                className={`flex min-h-11 min-w-11 items-center justify-center rounded-lg transition-colors ${
                  server.enabled
                    ? "text-severity-success hover:bg-severity-success/10"
                    : "text-(--text-tertiary) hover:bg-(--glass-5)"
                }`}
                aria-label={server.enabled ? "Disable server" : "Enable server"}
              >
                {server.enabled ? <Power className="h-3.5 w-3.5" /> : <PowerOff className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-(--text-tertiary) transition-colors hover:bg-(--glass-5)"
                aria-label="Refresh connection"
              >
                <RefreshCw className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onRemove(server.id)}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-(--text-tertiary) transition-colors hover:bg-severity-error/10 hover:text-severity-error"
                aria-label={`Remove ${server.name}`}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
          {server.status === "error" && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-severity-error">
              <AlertCircle className="h-3 w-3" />
              Connection failed: check server URL and availability
            </div>
          )}
        </div>

        {/* Desktop actions */}
        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggle(server.id)}
            className={`flex min-h-11 min-w-11 items-center justify-center rounded-lg transition-colors ${
              server.enabled
                ? "text-severity-success hover:bg-severity-success/10"
                : "text-(--text-tertiary) hover:bg-(--glass-5)"
            }`}
            aria-label={server.enabled ? "Disable server" : "Enable server"}
            title={server.enabled ? "Disable" : "Enable"}
          >
            {server.enabled ? <Power className="h-4 w-4" /> : <PowerOff className="h-4 w-4" />}
          </button>
          <button
            type="button"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-(--text-tertiary) transition-colors hover:bg-(--glass-5) hover:text-(--text-secondary)"
            aria-label="Refresh connection"
            title="Refresh"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onRemove(server.id)}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-(--text-tertiary) transition-colors hover:bg-severity-error/10 hover:text-severity-error"
            aria-label={`Remove ${server.name}`}
            title="Remove"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
