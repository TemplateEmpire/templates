'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Plus, Trash2, Copy } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ConnectedAccounts } from './connected-accounts';

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

interface Webhook {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  createdAt: string;
}

interface ConnectedAccount {
  provider: string;
  providerEmail: string | null;
  providerUsername: string | null;
  createdAt: string;
}

const WEBHOOK_EVENTS = [
  'order.created',
  'order.paid',
  'order.shipped',
  'order.delivered',
  'payout.created',
  'payout.paid',
  'api_key.created',
  'api_key.revoked',
] as const;

interface IntegrationsTabProps {
  apiKeys: ApiKey[];
  webhooks: Webhook[];
  connectedAccounts: ConnectedAccount[];
  fetchWithAuth: (url: string, options?: RequestInit) => Promise<Response>;
  setApiKeys: React.Dispatch<React.SetStateAction<ApiKey[]>>;
  setWebhooks: React.Dispatch<React.SetStateAction<Webhook[]>>;
  setConnectedAccounts: React.Dispatch<React.SetStateAction<ConnectedAccount[]>>;
}

export function IntegrationsTab({
  apiKeys,
  webhooks,
  connectedAccounts,
  fetchWithAuth,
  setApiKeys,
  setWebhooks,
  setConnectedAccounts,
}: IntegrationsTabProps) {
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyValue, setNewKeyValue] = useState<string | null>(null);
  const [keyDialogOpen, setKeyDialogOpen] = useState(false);
  const [creatingKey, setCreatingKey] = useState(false);

  const [webhookDialogOpen, setWebhookDialogOpen] = useState(false);
  const [newWebhookUrl, setNewWebhookUrl] = useState('');
  const [newWebhookEvents, setNewWebhookEvents] = useState<string[]>([]);
  const [creatingWebhook, setCreatingWebhook] = useState(false);
  const [actionInFlight, setActionInFlight] = useState<Set<string>>(new Set());

  const createApiKey = async () => {
    if (!newKeyName.trim() || creatingKey) return;
    setCreatingKey(true);
    try {
      const res = await fetchWithAuth('/api/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newKeyName }),
      });
      if (res.ok) {
        const d = (await res.json()).data;
        setNewKeyValue(d.key);
        setApiKeys((prev) => [{ id: d.id, name: d.name, prefix: d.prefix, createdAt: d.createdAt, lastUsedAt: null, revokedAt: null }, ...prev]);
        setNewKeyName('');
      } else {
        const e = await res.json();
        toast.error(e.error?.message ?? 'Failed to create key');
      }
    } finally {
      setCreatingKey(false);
    }
  };

  const revokeApiKey = async (id: string) => {
    if (actionInFlight.has(id)) return;
    setActionInFlight((prev) => new Set(prev).add(id));
    try {
      const res = await fetchWithAuth(`/api/api-keys/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setApiKeys((prev) => prev.map((k) => (k.id === id ? { ...k, revokedAt: new Date().toISOString() } : k)));
        toast.success('API key revoked');
      } else {
        toast.error('Failed to revoke API key');
      }
    } finally {
      setActionInFlight((prev) => { const next = new Set(prev); next.delete(id); return next; });
    }
  };

  const deleteWebhook = async (id: string) => {
    if (actionInFlight.has(id)) return;
    setActionInFlight((prev) => new Set(prev).add(id));
    try {
      const res = await fetchWithAuth(`/api/webhooks/user/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setWebhooks((prev) => prev.filter((w) => w.id !== id));
        toast.success('Webhook deleted');
      } else {
        toast.error('Failed to delete webhook');
      }
    } finally {
      setActionInFlight((prev) => { const next = new Set(prev); next.delete(id); return next; });
    }
  };

  const createWebhook = async () => {
    if (!newWebhookUrl.trim() || newWebhookEvents.length === 0 || creatingWebhook) return;
    setCreatingWebhook(true);
    try {
      const res = await fetchWithAuth('/api/webhooks/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: newWebhookUrl, events: newWebhookEvents }),
      });
      if (res.ok) {
        const d = (await res.json()).data;
        setWebhooks((prev) => [d, ...prev]);
        setNewWebhookUrl('');
        setNewWebhookEvents([]);
        setWebhookDialogOpen(false);
        toast.success('Webhook created');
      } else {
        const e = await res.json();
        toast.error(e.error?.message ?? 'Failed to create webhook');
      }
    } finally {
      setCreatingWebhook(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Connected Accounts */}
      <ConnectedAccounts
        connectedAccounts={connectedAccounts}
        fetchWithAuth={fetchWithAuth}
        setConnectedAccounts={setConnectedAccounts}
      />

      {/* API Keys */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-medium text-muted-foreground">API Keys</h3>
          <Dialog open={keyDialogOpen} onOpenChange={(o) => { setKeyDialogOpen(o); if (!o) setNewKeyValue(null); }}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Plus className="size-4" />
                Create Key
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {newKeyValue ? 'API Key Created' : 'Create API Key'}
                </DialogTitle>
                <DialogDescription>
                  {newKeyValue
                    ? 'Copy this key now. You won\'t be able to see it again.'
                    : 'Give your API key a name to identify it.'}
                </DialogDescription>
              </DialogHeader>
              {newKeyValue ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-muted p-3 font-mono text-sm">
                    <span className="flex-1 select-all break-all">{newKeyValue}</span>
                    <button
                      onClick={() => { navigator.clipboard.writeText(newKeyValue); toast.success('Copied!'); }}
                      className="shrink-0 text-muted-foreground hover:text-foreground"
                    >
                      <Copy className="size-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <Input
                    placeholder="e.g. Production, Development"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                  />
                  <Button onClick={createApiKey} disabled={creatingKey || !newKeyName.trim()}>
                    {creatingKey ? 'Creating...' : 'Create'}
                  </Button>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
        <div className="rounded-xl border border-border bg-card">
          {apiKeys.map((k, i) => (
            <div
              key={k.id}
              className={`flex items-center justify-between px-4 py-3 ${
                i < apiKeys.length - 1 ? 'border-b border-border/50' : ''
              }`}
            >
              <div>
                <p className="text-sm text-foreground">{k.name}</p>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                  {k.prefix}...
                </p>
              </div>
              <div className="flex items-center gap-3">
                {k.revokedAt ? (
                  <Badge variant="destructive">Revoked</Badge>
                ) : (
                  <button
                    onClick={() => revokeApiKey(k.id)}
                    disabled={actionInFlight.has(k.id)}
                    className="text-xs text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actionInFlight.has(k.id) ? 'Revoking...' : 'Revoke'}
                  </button>
                )}
              </div>
            </div>
          ))}
          {apiKeys.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              No API keys. Create one to get started.
            </p>
          )}
        </div>
      </div>

      {/* Webhooks */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-medium text-muted-foreground">Webhooks</h3>
          <Dialog open={webhookDialogOpen} onOpenChange={(o) => { setWebhookDialogOpen(o); if (!o) { setNewWebhookUrl(''); setNewWebhookEvents([]); } }}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Plus className="size-4" />
                Add Webhook
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Webhook</DialogTitle>
                <DialogDescription>
                  Enter a URL and select the events you want to receive.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="https://example.com/webhook"
                  value={newWebhookUrl}
                  onChange={(e) => setNewWebhookUrl(e.target.value)}
                />
                <div className="space-y-2">
                  <p className="text-sm font-medium">Events</p>
                  {WEBHOOK_EVENTS.map((event) => (
                    <label key={event} className="flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        aria-label={`Receive ${event} webhook events`}
                        type="checkbox"
                        checked={newWebhookEvents.includes(event)}
                        onChange={(e) => {
                          setNewWebhookEvents((prev) =>
                            e.target.checked ? [...prev, event] : prev.filter((ev) => ev !== event)
                          );
                        }}
                      />
                      {event}
                    </label>
                  ))}
                </div>
                <Button
                  onClick={createWebhook}
                  disabled={creatingWebhook || !newWebhookUrl.trim() || newWebhookEvents.length === 0}
                >
                  {creatingWebhook ? 'Creating...' : 'Create Webhook'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        <div className="rounded-xl border border-border bg-card">
          {webhooks.map((w, i) => (
            <div
              key={w.id}
              className={`flex items-center justify-between px-4 py-3 ${
                i < webhooks.length - 1 ? 'border-b border-border/50' : ''
              }`}
            >
              <div>
                <p className="font-mono text-sm text-foreground">
                  {w.url}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1 sm:gap-2">
                  {w.events.map((e) => (
                    <Badge key={e} variant="outline" className="text-[10px]">{e}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={w.active ? 'success' : 'outline'}>
                  {w.active ? 'Active' : 'Inactive'}
                </Badge>
                <button
                  onClick={() => deleteWebhook(w.id)}
                  disabled={actionInFlight.has(w.id)}
                  className="text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
          {webhooks.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              No webhooks configured.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
