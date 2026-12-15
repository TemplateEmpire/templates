"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { SCOPE_OPTIONS, SCOPE_COLORS } from "./api-keys-data";
import type { Scope } from "./api-keys-data";

interface ApiKeyCreateFormProps {
  newName: string;
  onNameChange: (name: string) => void;
  newScopes: Set<Scope>;
  onToggleScope: (scope: Scope) => void;
  onCreate: () => void;
  onClose: () => void;
}

export function ApiKeyCreateForm({
  newName, onNameChange, newScopes, onToggleScope, onCreate, onClose,
}: ApiKeyCreateFormProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  return (
    <div className="rounded-xl border border-(--glass-10) bg-(--bg-surface) p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-(--text-primary)">Create new API key</h3>
        <button type="button" onClick={onClose} aria-label="Close API key form" className="flex min-h-11 min-w-11 items-center justify-center rounded-md text-(--text-tertiary) hover:text-(--text-secondary) hover:bg-(--glass-5) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mb-4 space-y-3">
        <div>
          <label htmlFor="api-key-name" className="mb-1.5 block text-xs font-medium text-(--text-secondary)">Key name</label>
          <input
            ref={nameInputRef}
            id="api-key-name"
            type="text"
            value={newName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="e.g. Production, Staging, CI/CD"
            className="w-full rounded-lg border border-(--glass-10) bg-(--bg-elevated) px-3 py-2 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent)/50 focus:outline-none"
            onKeyDown={(e) => { if (e.key === "Enter") onCreate(); }}
          />
        </div>
        <div>
          <p className="mb-1.5 block text-xs font-medium text-(--text-secondary)">Scopes</p>
          <div className="flex flex-wrap gap-2">
            {SCOPE_OPTIONS.map((scope) => (
              <button
                key={scope}
                type="button"
                onClick={() => onToggleScope(scope)}
                aria-pressed={newScopes.has(scope)}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-3 py-2 text-xs font-medium transition-colors md:min-h-9 md:min-w-9 ${
                  newScopes.has(scope)
                    ? SCOPE_COLORS[scope]
                    : "bg-(--glass-5) text-(--text-tertiary) hover:bg-(--glass-10)"
                }`}
              >
                {scope}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2 text-sm text-(--text-secondary) hover:bg-(--glass-5)">
          Cancel
        </button>
        <button
          type="button"
          onClick={onCreate}
          disabled={!newName.trim()}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-(--brand-accent) px-4 py-2 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-40"
        >
          Generate key
        </button>
      </div>
    </div>
  );
}
