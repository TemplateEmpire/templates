'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Unlink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface ConnectedAccount {
  provider: string;
  providerEmail: string | null;
  providerUsername: string | null;
  createdAt: string;
}

const OAUTH_PROVIDERS = [
  { id: 'google', name: 'Google', color: 'bg-oauth-google text-oauth-google-foreground' },
  { id: 'github', name: 'GitHub', color: 'bg-oauth-github text-oauth-github-foreground' },
] as const;
const CONNECT_REDIRECT = encodeURIComponent('/settings?tab=integrations');
type OAuthProviderId = typeof OAUTH_PROVIDERS[number]['id'];

interface ConnectedAccountsProps {
  connectedAccounts: ConnectedAccount[];
  providerAvailability: Partial<Record<OAuthProviderId, boolean>>;
  hasPassword: boolean;
  fetchWithAuth: (url: string, options?: RequestInit) => Promise<Response>;
  setConnectedAccounts: React.Dispatch<React.SetStateAction<ConnectedAccount[]>>;
}

export function ConnectedAccounts({
  connectedAccounts,
  providerAvailability,
  hasPassword,
  fetchWithAuth,
  setConnectedAccounts,
}: ConnectedAccountsProps) {
  const [actionInFlight, setActionInFlight] = useState<Set<string>>(new Set());
  // Provider currently in "confirm disconnect" mode, plus its step-up password.
  // Unlinking a provider is a sensitive credential change, so it requires
  // reauthentication server-side; password-backed accounts must supply it here.
  const [confirming, setConfirming] = useState<string | null>(null);
  const [password, setPassword] = useState('');

  const resetConfirm = () => {
    setConfirming(null);
    setPassword('');
  };

  const disconnectOAuth = async (provider: string) => {
    if (actionInFlight.has(provider)) return;
    if (hasPassword && !password) {
      toast.error('Current password is required');
      return;
    }
    setActionInFlight((prev) => new Set(prev).add(provider));
    try {
      const res = await fetchWithAuth(`/api/users/me/accounts/${provider}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hasPassword ? { password } : {}),
      });
      if (res.ok) {
        setConnectedAccounts((prev) => prev.filter((a) => a.provider !== provider));
        toast.success(`${provider} account disconnected`);
        resetConfirm();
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
          const configured = providerAvailability[p.id] === true;
          const isConfirming = confirming === p.id;
          const inFlight = actionInFlight.has(p.id);
          return (
            <div
              key={p.id}
              className={`px-4 py-3 ${
                i < OAUTH_PROVIDERS.length - 1 ? 'border-b border-border/50' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`size-8 rounded-full ${p.color} flex items-center justify-center text-xs font-bold`}>
                    {p.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{p.name}</p>
                    {connected ? (
                      <p className="text-xs text-muted-foreground">
                        {connected.providerEmail ?? connected.providerUsername ?? 'Connected'}
                      </p>
                    ) : !configured ? (
                      <p className="text-xs text-muted-foreground">Provider not configured</p>
                    ) : (
                      <p className="text-xs text-muted-foreground">Not connected</p>
                    )}
                  </div>
                </div>
                {connected ? (
                  !isConfirming && (
                    <button
                      onClick={() => { resetConfirm(); setConfirming(p.id); }}
                      disabled={inFlight}
                      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Unlink className="size-3.5" />
                      Disconnect
                    </button>
                  )
                ) : (
                  configured ? (
                    <a
                      href={`/api/auth/oauth/${p.id}?redirect_uri=${CONNECT_REDIRECT}`}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Connect
                    </a>
                  ) : (
                    <span className="text-xs font-medium text-muted-foreground" aria-disabled="true">
                      Not configured
                    </span>
                  )
                )}
              </div>

              {connected && isConfirming && (
                <div className="mt-3 space-y-2 rounded-lg border border-border/60 bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">
                    {hasPassword
                      ? 'Enter your current password to disconnect this provider.'
                      : 'Disconnect this provider? You may need to sign in again to reconfirm your identity.'}
                  </p>
                  {hasPassword && (
                    <Input
                      type="password"
                      autoComplete="current-password"
                      aria-label="Current password"
                      placeholder="Current password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  )}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => disconnectOAuth(p.id)}
                      disabled={inFlight || (hasPassword && !password)}
                    >
                      {inFlight ? 'Disconnecting...' : 'Confirm'}
                    </Button>
                    <Button size="sm" variant="outline" onClick={resetConfirm} disabled={inFlight}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
