'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Unlink } from 'lucide-react';

interface ConnectedAccount {
  provider: string;
  providerEmail: string | null;
  providerUsername: string | null;
  createdAt: string;
}

const OAUTH_PROVIDERS = [
  { id: 'google', name: 'Google', badgeClassName: 'bg-oauth-google text-oauth-google-foreground' },
  { id: 'github', name: 'GitHub', badgeClassName: 'bg-oauth-github text-oauth-github-foreground' },
] as const;

interface ConnectedAccountsProps {
  connectedAccounts: ConnectedAccount[];
  fetchWithAuth: (url: string, options?: RequestInit) => Promise<Response>;
  setConnectedAccounts: React.Dispatch<React.SetStateAction<ConnectedAccount[]>>;
}

export function ConnectedAccounts({
  connectedAccounts,
  fetchWithAuth,
  setConnectedAccounts,
}: ConnectedAccountsProps) {
  const [actionInFlight, setActionInFlight] = useState<Set<string>>(new Set());

  const disconnectOAuth = async (provider: string) => {
    if (actionInFlight.has(provider)) return;
    setActionInFlight((prev) => new Set(prev).add(provider));
    try {
      const res = await fetchWithAuth(`/api/users/me/accounts/${provider}`, { method: 'DELETE' });
      if (res.ok) {
        setConnectedAccounts((prev) => prev.filter((a) => a.provider !== provider));
        toast.success(`${provider} account disconnected`);
      } else {
        const e = await res.json().catch(() => null);
        toast.error(e?.error?.message ?? 'Failed to disconnect account');
      }
    } finally {
      setActionInFlight((prev) => { const next = new Set(prev); next.delete(provider); return next; });
    }
  };

  return (
    <div>
      <h3 className="mb-3 text-sm font-medium text-muted-foreground">Connected Accounts</h3>
      <div className="rounded-xl border border-border bg-card">
        {OAUTH_PROVIDERS.map((p, i) => {
          const connected = connectedAccounts.find((a) => a.provider === p.id);
          return (
            <div
              key={p.id}
              className={`flex items-center justify-between px-4 py-3 ${
                i < OAUTH_PROVIDERS.length - 1 ? 'border-b border-border/50' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`size-8 rounded-full ${p.badgeClassName} flex items-center justify-center text-xs font-bold`}>
                  {p.name[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{p.name}</p>
                  {connected ? (
                    <p className="text-xs text-muted-foreground">
                      {connected.providerEmail ?? connected.providerUsername ?? 'Connected'}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">Not connected</p>
                  )}
                </div>
              </div>
              {connected ? (
                <button
                  onClick={() => disconnectOAuth(p.id)}
                  disabled={actionInFlight.has(p.id)}
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Unlink className="size-3.5" />
                  {actionInFlight.has(p.id) ? 'Disconnecting...' : 'Disconnect'}
                </button>
              ) : (
                <a
                  href={`/api/auth/oauth/${p.id}?redirect_uri=${encodeURIComponent('/settings?tab=integrations')}`}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Connect
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
