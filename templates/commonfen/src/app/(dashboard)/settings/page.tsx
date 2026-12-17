'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  ProfileCard,
  PasswordCard,
  AvatarCard,
  ConsentCard,
  DownloadDataCard,
  DeleteAccountCard,
} from './settings-form';
import { NotificationsTab } from '@/components/settings/notifications-tab';
import { IntegrationsTab } from '@/components/settings/integrations-tab';
import { toast } from 'sonner';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  avatarUrl: string | null;
  hasPassword: boolean;
  profileVisibility: 'public' | 'private';
}

interface NotifPref {
  type: string;
  label: string;
  emailEnabled: boolean;
  inAppEnabled: boolean;
}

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

const VALID_TABS = ['profile', 'security', 'notifications', 'integrations', 'privacy', 'danger'] as const;

export default function SettingsPage() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const resolvedTab = VALID_TABS.includes(tabParam as typeof VALID_TABS[number]) ? tabParam! : 'profile';
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [prefs, setPrefs] = useState<NotifPref[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // OAuth link callback feedback. The connect-OAuth flow lands the user back
  // here with ?linked=<provider> on success, ?linked=<provider>-already if it
  // was already linked to this account, or ?error=OAUTH_ALREADY_LINKED_TO_OTHER
  // if the OAuth identity is bound to a different local account.
  useEffect(() => {
    const linked = searchParams.get('linked');
    const err = searchParams.get('error');
    const provider = searchParams.get('provider');
    // Whitelist provider names before rendering — prevents reflected XSS-shaped
    // text injection via crafted `?linked=…` or `?provider=…` URLs.
    const providerLabel = (raw: string | null | undefined): string | null => {
      if (raw === 'github') return 'GitHub';
      if (raw === 'google') return 'Google';
      return null;
    };
    if (linked) {
      const [name, status] = linked.split('-');
      const providerName = providerLabel(name);
      if (providerName) {
        toast.success(
          status === 'already' ? `${providerName} is already connected.` : `${providerName} connected.`,
        );
      }
    } else if (err === 'OAUTH_ALREADY_LINKED_TO_OTHER') {
      const providerName = providerLabel(provider) ?? 'OAuth';
      toast.error(`${providerName} account is already linked to a different user.`, {
        description: 'Sign out of that account on the provider, or unlink it from there first.',
        duration: 7000,
      });
    }
    // Only on first mount of search params
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;

    try {
      const [profileRes, prefsRes, keysRes, hooksRes, accountsRes] = await Promise.all([
        fetchWithAuth('/api/users/me'),
        fetchWithAuth('/api/settings/notifications'),
        fetchWithAuth('/api/api-keys'),
        fetchWithAuth('/api/webhooks/user'),
        fetchWithAuth('/api/users/me/accounts'),
      ]);

      if (profileRes.status === 401) { await logout(); return; }

      if (profileRes.ok) setProfile((await profileRes.json()).data);
      if (prefsRes.ok) setPrefs((await prefsRes.json()).data.preferences);
      if (keysRes.ok) setApiKeys((await keysRes.json()).data.keys);
      if (hooksRes.ok) setWebhooks((await hooksRes.json()).data.webhooks);
      if (accountsRes.ok) setConnectedAccounts((await accountsRes.json()).data.accounts);
    } catch {
      setError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, fetchWithAuth, logout]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth-gated client fetch pattern: effect triggers only after auth resolves; fetchData is a stable useCallback.
    fetchData();
  }, [authLoading, isAuthenticated, fetchData]);

  const togglePref = async (type: string, field: 'emailEnabled' | 'inAppEnabled', value: boolean) => {
    const pref = prefs.find((p) => p.type === type);
    if (!pref) return;

    const updated = { type, emailEnabled: pref.emailEnabled, inAppEnabled: pref.inAppEnabled, [field]: value };
    const res = await fetchWithAuth('/api/settings/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preferences: [updated] }),
    });
    if (res.ok) {
      setPrefs((prev) => prev.map((p) => (p.type === type ? { ...p, [field]: value } : p)));
    } else {
      toast.error('Failed to update notification preference');
    }
  };

  if (loading || authLoading) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="h-8 w-32 animate-pulse rounded bg-muted" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-48 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{error ?? 'Failed to load settings.'}</p>
        <button onClick={fetchData} className="mt-4 text-sm text-primary hover:underline">
          Try again
        </button>
      </div>
    );
  }

  const defaultTab = resolvedTab === 'security' && !profile.hasPassword ? 'profile' : resolvedTab;

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-display text-2xl tracking-tight">
        Settings
      </h1>

      <Tabs defaultValue={defaultTab}>
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          {profile.hasPassword && <TabsTrigger value="security">Security</TabsTrigger>}
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
          <TabsTrigger value="danger">Danger Zone</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <ProfileCard profile={profile} />
          <AvatarCard profile={profile} />

        </TabsContent>

        {profile.hasPassword && (
          <TabsContent value="security" className="space-y-6">
            <PasswordCard />
          </TabsContent>
        )}

        <TabsContent value="notifications">
          <NotificationsTab prefs={prefs} onToggle={togglePref} />
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <IntegrationsTab
            apiKeys={apiKeys}
            webhooks={webhooks}
            connectedAccounts={connectedAccounts}
            fetchWithAuth={fetchWithAuth}
            setApiKeys={setApiKeys}
            setWebhooks={setWebhooks}
            setConnectedAccounts={setConnectedAccounts}
          />
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <ConsentCard />
          <DownloadDataCard />
        </TabsContent>

        <TabsContent value="danger">
          <DeleteAccountCard email={profile.email} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
