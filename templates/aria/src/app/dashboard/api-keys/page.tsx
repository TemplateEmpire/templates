/* DEMO_CONTENT */
/*
 * Dashboard surface. Renders demo seed data imported from a sibling
 * `*-data.ts` file (look for the import at the top of the source).
 * The data file carries the canonical replacement checklist; this page is
 * presentation only. Developers must replace seed data, plan limits, demo
 * counts, fake usernames, fake emails, and any plausible-looking metrics
 * before publishing. See DEMO_CONTENT.md for the full list.
 */

"use client";

import { useRef, useState } from "react";
import {
  Key, Plus, Copy, Check, X, ShieldCheck, Activity, Clock,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { INITIAL_KEYS } from "@/components/dashboard/api-keys-data";
import type { ApiKey, Scope } from "@/components/dashboard/api-keys-data";
import { ApiKeyCreateForm } from "@/components/dashboard/ApiKeyCreateForm";
import { ApiKeyRow } from "@/components/dashboard/ApiKeyRow";
import { useManagedTimeout } from "@/hooks";

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKey[]>(INITIAL_KEYS);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState<number | null>(null);
  const [revokeConfirm, setRevokeConfirm] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newScopes, setNewScopes] = useState<Set<Scope>>(new Set(["read"]));
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [createdCopied, setCreatedCopied] = useState(false);
  const [copyStatusMessage, setCopyStatusMessage] = useState("");
  const createTriggerRef = useRef<HTMLButtonElement>(null);
  const scheduleCopiedReset = useManagedTimeout();
  const scheduleCreatedCopiedReset = useManagedTimeout();
  const scheduleCopyStatusReset = useManagedTimeout();

  function toggleReveal(id: number) {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  async function copyKey(id: number, key: string) {
    try {
      await navigator.clipboard.writeText(key);
      setCopied(id);
      setCopyStatusMessage("API key copied.");
      scheduleCopiedReset(() => setCopied(null), 2000);
      scheduleCopyStatusReset(() => setCopyStatusMessage(""), 2500);
    } catch {
      setCopyStatusMessage("Could not copy API key. Copy it manually from the revealed value.");
      scheduleCopyStatusReset(() => setCopyStatusMessage(""), 4000);
    }
  }

  async function copyCreatedKey() {
    if (!createdKey) return;
    try {
      await navigator.clipboard.writeText(createdKey);
      setCreatedCopied(true);
      setCopyStatusMessage("New API key copied.");
      scheduleCreatedCopiedReset(() => setCreatedCopied(false), 2000);
      scheduleCopyStatusReset(() => setCopyStatusMessage(""), 2500);
    } catch {
      setCopyStatusMessage("Could not copy the new API key. Copy it manually from the field.");
      scheduleCopyStatusReset(() => setCopyStatusMessage(""), 4000);
    }
  }

  function revokeKey(id: number) {
    setKeys((prev) => prev.filter((k) => k.id !== id));
    setRevokeConfirm(null);
  }

  function toggleScope(scope: Scope) {
    setNewScopes((prev) => {
      const next = new Set(prev);
      if (next.has(scope)) { if (next.size === 1) return next; next.delete(scope); } else { next.add(scope); }
      return next;
    });
  }

  function createKey() {
    if (!newName.trim()) return;
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const array = new Uint32Array(30);
    crypto.getRandomValues(array);
    const rand = Array.from(array, (v) => chars[v % chars.length]).join("");
    const generated = `tmpl_${SITE_CONFIG.slug}_${Date.now().toString(36)}_${rand}`;
    const newKey: ApiKey = {
      id: Date.now(), name: newName.trim(), key: generated,
      created: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      lastUsed: "Never", requests: "0", scopes: Array.from(newScopes), active: true,
    };
    setKeys((prev) => [newKey, ...prev]);
    setCreatedKey(generated);
    setNewName("");
    setNewScopes(new Set(["read"]));
    setShowCreate(false);
    window.requestAnimationFrame(() => createTriggerRef.current?.focus());
  }

  function closeCreateForm() {
    setShowCreate(false);
    window.requestAnimationFrame(() => createTriggerRef.current?.focus());
  }

  const activeCount = keys.filter((k) => k.active).length;
  const totalRequests = keys.reduce((acc, k) => acc + parseInt(k.requests.replace(/,/g, "") || "0"), 0);

  return (
    <div className="space-y-6">
      <span className="sr-only" role="status" aria-live="polite">{copyStatusMessage}</span>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-(--text-primary)">API Keys</h1>
          <p className="text-sm text-(--text-tertiary)">Manage access credentials for the {SITE_CONFIG.name} API.</p>
        </div>
        <button ref={createTriggerRef} type="button" onClick={() => { setShowCreate(true); setCreatedKey(null); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-(--brand-accent) px-4 py-2 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)">
          <Plus className="h-4 w-4" /> New API Key
        </button>
      </div>

      {createdKey && (
        <div role="status" aria-live="polite" className="rounded-xl border border-severity-success/20 bg-severity-success/5 p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-severity-success" />
              <p className="text-sm font-semibold text-severity-success">Key created: copy it now</p>
            </div>
            <button type="button" onClick={() => setCreatedKey(null)} className="flex min-h-11 min-w-11 items-center justify-center text-(--text-tertiary) hover:text-(--text-secondary)" aria-label="Dismiss"><X className="h-4 w-4" /></button>
          </div>
          <p className="mb-3 text-xs text-(--text-tertiary)">This key will not be shown again. Store it somewhere safe.</p>
          <div className="flex items-center gap-3 rounded-lg bg-(--bg-elevated) px-3 py-2">
            <code className="flex-1 break-all font-mono text-xs text-(--text-primary)">{createdKey}</code>
            <button type="button" onClick={copyCreatedKey} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center text-(--text-tertiary) transition-colors hover:text-(--text-primary)" aria-label="Copy new key">
              {createdCopied ? <Check className="h-4 w-4 text-severity-success" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
          <span className="sr-only">{createdCopied ? "New API key copied." : ""}</span>
        </div>
      )}

      {showCreate && (
        <ApiKeyCreateForm newName={newName} onNameChange={setNewName} newScopes={newScopes} onToggleScope={toggleScope} onCreate={createKey} onClose={closeCreateForm} />
      )}

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total keys", value: keys.length, icon: Key, color: "text-[var(--model-violet)] bg-[var(--model-violet)]/10" },
          { label: "Active keys", value: activeCount, icon: Activity, color: "text-severity-success bg-severity-success/10" },
          { label: "Total requests", value: totalRequests.toLocaleString("en-US"), icon: Clock, color: "text-severity-info bg-severity-info/10" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
            <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${color}`}><Icon className="h-4 w-4" /></div>
            <p className="text-lg font-bold text-(--text-primary)">{value}</p>
            <p className="text-xs text-(--text-tertiary)">{label}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)]">
        <div className="border-b border-(--glass-5) px-6 py-4">
          <h2 className="text-sm font-semibold text-(--text-primary)">Your API Keys</h2>
        </div>
        <div className="divide-y divide-(--glass-5)">
          {keys.map((apiKey) => (
            <ApiKeyRow
              key={apiKey.id}
              apiKey={apiKey}
              revealed={revealed.has(apiKey.id)}
              copied={copied === apiKey.id}
              revokeConfirm={revokeConfirm === apiKey.id}
              onToggleReveal={() => toggleReveal(apiKey.id)}
              onCopy={() => copyKey(apiKey.id, apiKey.key)}
              onRevokeRequest={() => setRevokeConfirm(apiKey.id)}
              onRevokeConfirm={() => revokeKey(apiKey.id)}
              onRevokeCancel={() => setRevokeConfirm(null)}
            />
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] px-5 py-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-(--brand-accent-text)" />
          <div>
            <p className="text-sm font-medium text-(--text-primary)">Keep your keys secure</p>
            <p className="mt-0.5 text-xs text-(--text-tertiary)">
              Never expose API keys in client-side code or public repositories. Use environment variables and rotate keys regularly.{" "}
              <button type="button" className="text-(--brand-accent-text) underline-offset-2 hover:underline">Read our security guide →</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
