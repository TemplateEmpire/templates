"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Check, Copy, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT */

type Scope = "read" | "write" | "admin";
type KeyEnvironment = "live" | "test" | "ci" | "dev";

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  scopes: Scope[];
  created: string;
  lastUsed: string;
}

const INITIAL_KEYS: ApiKey[] = [
  {
    id: "1",
    name: "Production",
    prefix: "fk_live_****7f3a",
    scopes: ["read", "write", "admin"],
    created: "Jan 15, 2025",
    lastUsed: "2 min ago",
  },
  {
    id: "2",
    name: "Staging",
    prefix: "fk_test_****b2c1",
    scopes: ["read", "write"],
    created: "Feb 3, 2025",
    lastUsed: "1 hr ago",
  },
  {
    id: "3",
    name: "CI / CD",
    prefix: "fk_ci_****9e4d",
    scopes: ["read"],
    created: "Mar 10, 2025",
    lastUsed: "5 min ago",
  },
  {
    id: "4",
    name: "Local Dev",
    prefix: "fk_dev_****a8f0",
    scopes: ["read", "write"],
    created: "Mar 22, 2025",
    lastUsed: "Just now",
  },
];

const SCOPE_OPTIONS: Scope[] = ["read", "write", "admin"];

function ScopeBadge({ scope }: Readonly<{ scope: Scope }>) {
  const colors: Record<Scope, string> = {
    read: "text-[var(--accent-green)] bg-[var(--accent-green-muted)]",
    write: "text-[var(--accent-amber)] bg-[var(--accent-amber-muted)]",
    admin: "text-[var(--accent-red)] bg-[var(--accent-red-muted)]",
  };
  return <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${colors[scope]}`}>{scope}</span>;
}

function revealKey(apiKey: ApiKey): string {
  return apiKey.prefix.replace("****", "a3f8");
}

function KeyRow({
  apiKey,
  onCopy,
  onRevoke,
  copiedId,
}: Readonly<{
  apiKey: ApiKey;
  onCopy: (apiKey: ApiKey) => void;
  onRevoke: (apiKey: ApiKey) => void;
  copiedId: string | null;
}>) {
  const [revealed, setRevealed] = useState(false);
  const copied = copiedId === apiKey.id;
  return (
    <tr className="border-b border-[var(--border-primary)] last:border-0">
      <td className="px-4 py-3">
        <span className="text-sm font-medium text-[var(--text-primary)]">{apiKey.name}</span>
      </td>
      <td className="px-4 py-3">
        <span className="flex items-center gap-2">
          <code className="font-mono text-xs text-[var(--text-secondary)]">{revealed ? revealKey(apiKey) : apiKey.prefix}</code>
          <button
            type="button"
            onClick={() => setRevealed(!revealed)}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
            aria-label={revealed ? "Hide API key" : "Reveal API key"}
            aria-pressed={revealed}
          >
            {revealed ? <EyeOff aria-hidden="true" className="h-3.5 w-3.5" /> : <Eye aria-hidden="true" className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onCopy(apiKey)}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
            aria-label={copied ? "API key copied" : "Copy API key"}
          >
            {copied ? (
              <Check aria-hidden="true" className="h-3.5 w-3.5 text-[var(--status-success)]" />
            ) : (
              <Copy aria-hidden="true" className="h-3.5 w-3.5" />
            )}
          </button>
        </span>
      </td>
      <td className="hidden px-4 py-3 sm:table-cell">
        <span className="flex gap-1">
          {apiKey.scopes.map((s) => (
            <ScopeBadge key={s} scope={s} />
          ))}
        </span>
      </td>
      <td className="hidden px-4 py-3 text-xs text-[var(--text-tertiary)] md:table-cell">{apiKey.created}</td>
      <td className="px-4 py-3 text-right text-xs text-[var(--text-tertiary)]">{apiKey.lastUsed}</td>
      <td className="px-4 py-3 text-right">
        <button
          type="button"
          onClick={() => onRevoke(apiKey)}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded text-[var(--text-tertiary)] transition-colors hover:text-[var(--status-error)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          aria-label={`Revoke ${apiKey.name} key`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </td>
    </tr>
  );
}

function KeyCard({
  apiKey,
  onCopy,
  onRevoke,
  copiedId,
}: Readonly<{
  apiKey: ApiKey;
  onCopy: (apiKey: ApiKey) => void;
  onRevoke: (apiKey: ApiKey) => void;
  copiedId: string | null;
}>) {
  const [revealed, setRevealed] = useState(false);
  const copied = copiedId === apiKey.id;
  return (
    <div className="space-y-2 border-b border-[var(--border-primary)] px-4 py-3 last:border-0">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--text-primary)]">{apiKey.name}</span>
        <button
          type="button"
          onClick={() => onRevoke(apiKey)}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded text-[var(--text-tertiary)] transition-colors hover:text-[var(--status-error)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          aria-label={`Revoke ${apiKey.name} key`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate font-mono text-xs text-[var(--text-secondary)]">
          {revealed ? revealKey(apiKey) : apiKey.prefix}
        </code>
        <button
          type="button"
          onClick={() => setRevealed(!revealed)}
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-secondary)]"
          aria-label={revealed ? "Hide key" : "Reveal key"}
        >
          {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => onCopy(apiKey)}
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-secondary)]"
          aria-label={copied ? "API key copied" : "Copy key"}
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[var(--status-success)]" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
      <div className="flex items-center justify-between">
        <span className="flex gap-1">
          {apiKey.scopes.map((s) => (
            <ScopeBadge key={s} scope={s} />
          ))}
        </span>
        <span className="text-xs text-[var(--text-tertiary)]">{apiKey.lastUsed}</span>
      </div>
    </div>
  );
}

export default function ApiKeysPage() {
  const [keys, setKeys] = useState(INITIAL_KEYS);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [environment, setEnvironment] = useState<KeyEnvironment>("live");
  const [scopes, setScopes] = useState<Scope[]>(["read"]);
  const [message, setMessage] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scopeSet = useMemo(() => new Set(scopes), [scopes]);

  function toggleScope(scope: Scope) {
    setScopes((current) => {
      if (current.includes(scope)) {
        const next = current.filter((s) => s !== scope);
        return next.length ? next : current;
      }
      return [...current, scope];
    });
  }

  async function copyKey(apiKey: ApiKey) {
    try {
      await navigator.clipboard.writeText(revealKey(apiKey));
      setCopiedId(apiKey.id);
      setMessage(`${apiKey.name} key copied.`);
      window.setTimeout(() => setCopiedId((id) => (id === apiKey.id ? null : id)), 1500);
    } catch {
      setMessage("Copy failed. Select the key text manually.");
    }
  }

  function revokeKey(apiKey: ApiKey) {
    setKeys((current) => current.filter((key) => key.id !== apiKey.id));
    setMessage(`${apiKey.name} key revoked.`);
  }

  function createKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const suffix = Math.random().toString(16).slice(2, 6).padEnd(4, "0");
    const nextKey: ApiKey = {
      id: `new-${Date.now()}`,
      name: trimmedName,
      prefix: `fk_${environment}_****${suffix}`,
      scopes,
      created: "Just now",
      lastUsed: "Never",
    };
    setKeys((current) => [nextKey, ...current]);
    setName("");
    setEnvironment("live");
    setScopes(["read"]);
    setShowCreate(false);
    setMessage(`${trimmedName} key created.`);
  }

  return (
    <MotionDiv variants={smoothStagger} initial="hidden" animate="visible">
      <MotionDiv variants={smoothFadeUp} className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">API Keys</h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">Manage keys for authenticating with the {SITE_CONFIG.name} API.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((open) => !open)}
          aria-expanded={showCreate}
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-accent)] px-3 py-2 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
        >
          {showCreate ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showCreate ? "Cancel" : "Create key"}
        </button>
      </MotionDiv>

      {message && (
        <MotionDiv
          variants={smoothFadeUp}
          role="status"
          aria-live="polite"
          className="mt-4 rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-secondary)]"
        >
          {message}
        </MotionDiv>
      )}

      {showCreate && (
        <MotionDiv variants={smoothFadeUp} className="mt-6 rounded-lg border border-[var(--brand-accent)]/30 bg-[var(--bg-surface)] p-4">
          <form onSubmit={createKey} className="grid gap-4 lg:grid-cols-[1fr_160px_1.3fr_auto] lg:items-end">
            <div>
              <label htmlFor="key-name" className="text-xs font-medium text-[var(--text-secondary)]">
                Key name
              </label>
              <input
                id="key-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Production deployer"
                className="mt-1.5 w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
                required
              />
            </div>
            <div>
              <label htmlFor="key-environment" className="text-xs font-medium text-[var(--text-secondary)]">
                Environment
              </label>
              <select
                id="key-environment"
                value={environment}
                onChange={(event) => setEnvironment(event.target.value as KeyEnvironment)}
                className="mt-1.5 w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
              >
                <option value="live">Live</option>
                <option value="test">Test</option>
                <option value="ci">CI</option>
                <option value="dev">Dev</option>
              </select>
            </div>
            <fieldset>
              <legend className="text-xs font-medium text-[var(--text-secondary)]">Scopes</legend>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {SCOPE_OPTIONS.map((scope) => (
                  <label
                    key={scope}
                    className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 text-xs text-[var(--text-secondary)]"
                  >
                    <input
                      type="checkbox"
                      checked={scopeSet.has(scope)}
                      onChange={() => toggleScope(scope)}
                      className="h-3.5 w-3.5 accent-[var(--brand-accent)]"
                    />
                    {scope}
                  </label>
                ))}
              </div>
            </fieldset>
            <button
              type="submit"
              className="min-h-10 rounded-md bg-[var(--brand-accent)] px-4 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
            >
              Generate
            </button>
          </form>
        </MotionDiv>
      )}

      <MotionDiv variants={smoothFadeUp} className="mt-6 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)]">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-primary)]">
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Name</th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Key</th>
                <th className="hidden px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)] sm:table-cell">Scopes</th>
                <th className="hidden px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)] md:table-cell">Created</th>
                <th className="px-4 py-2.5 text-right text-xs font-medium text-[var(--text-tertiary)]">Last used</th>
                <th className="px-4 py-2.5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <KeyRow key={key.id} apiKey={key} onCopy={copyKey} onRevoke={revokeKey} copiedId={copiedId} />
              ))}
            </tbody>
          </table>
        </div>
        <div className="md:hidden">
          {keys.map((key) => (
            <KeyCard key={key.id} apiKey={key} onCopy={copyKey} onRevoke={revokeKey} copiedId={copiedId} />
          ))}
        </div>
      </MotionDiv>

      <MotionDiv variants={smoothFadeUp} className="mt-4 text-xs text-[var(--text-tertiary)]">
        API keys are scoped to the current project. Rotate keys regularly for security.
      </MotionDiv>
    </MotionDiv>
  );
}
