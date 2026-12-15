"use client";

import { Key, Copy, Check, Trash2, Eye, EyeOff, AlertTriangle } from "lucide-react";
import { SCOPE_COLORS, maskKey } from "./api-keys-data";
import type { ApiKey } from "./api-keys-data";

interface ApiKeyRowProps {
  apiKey: ApiKey;
  revealed: boolean;
  copied: boolean;
  revokeConfirm: boolean;
  onToggleReveal: () => void;
  onCopy: () => void;
  onRevokeRequest: () => void;
  onRevokeConfirm: () => void;
  onRevokeCancel: () => void;
}

export function ApiKeyRow({
  apiKey, revealed, copied, revokeConfirm,
  onToggleReveal, onCopy, onRevokeRequest, onRevokeConfirm, onRevokeCancel,
}: ApiKeyRowProps) {
  return (
    <div className="px-6 py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            apiKey.active ? "bg-(--brand-accent)/10" : "bg-(--glass-5)"
          }`}>
            <Key className={`h-4 w-4 ${apiKey.active ? "text-(--brand-accent-text)" : "text-(--text-tertiary)"}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-(--text-primary)">{apiKey.name}</span>
              {!apiKey.active && (
                <span className="rounded-md bg-(--glass-5) px-1.5 py-0.5 text-xs text-(--text-tertiary)">revoked</span>
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap gap-1">
              {apiKey.scopes.map((scope) => (
                <span key={scope} className={`rounded px-1.5 py-0.5 text-xs font-medium ${SCOPE_COLORS[scope] ?? "bg-(--glass-5) text-(--text-tertiary)"}`}>
                  {scope}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="flex items-center gap-2">
            <code className="font-mono text-xs text-(--text-tertiary)">
              {revealed ? apiKey.key : maskKey(apiKey.key)}
            </code>
            <button
              type="button"
              onClick={onToggleReveal}
              className="flex min-h-11 min-w-11 items-center justify-center text-(--text-tertiary) transition-colors hover:text-(--text-secondary)"
              aria-label={revealed ? "Hide key" : "Reveal key"}
            >
              {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onCopy}
              className="flex min-h-11 min-w-11 items-center justify-center text-(--text-tertiary) transition-colors hover:text-(--text-secondary)"
              aria-label="Copy key"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-severity-success" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs text-(--text-tertiary)">
            <span>Created {apiKey.created}</span>
            <span>Last used: {apiKey.lastUsed}</span>
            <span>{apiKey.requests} requests</span>
          </div>
        </div>
      </div>

      {apiKey.active && (
        <div className="mt-3 flex justify-end">
          {revokeConfirm ? (
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-xs text-severity-warning">
                <AlertTriangle className="h-3 w-3" /> Revoke permanently?
              </span>
              <button type="button" onClick={onRevokeConfirm} className="rounded-lg bg-severity-error/10 px-3 min-h-11 text-xs font-medium text-severity-error hover:bg-severity-error/20">
                Yes, revoke
              </button>
              <button type="button" onClick={onRevokeCancel} className="min-h-11 px-2 text-xs text-(--text-tertiary) hover:text-(--text-secondary)">
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRevokeRequest}
              className="flex items-center gap-1.5 min-h-11 py-1 text-xs text-(--text-tertiary) transition-colors hover:text-severity-error"
            >
              <Trash2 className="h-3 w-3" />
              Revoke
            </button>
          )}
        </div>
      )}
    </div>
  );
}
