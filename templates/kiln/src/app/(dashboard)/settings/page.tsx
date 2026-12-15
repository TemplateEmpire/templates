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

interface IntegrationStatus {
  name: string;
  label: string;
  configured: boolean;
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
  const [integrationStatuses, setIntegrationStatuses] = useState<IntegrationStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;

    try {
      const [profileRes, prefsRes, keysRes, hooksRes, accountsRes, statusesRes] = await Promise.all([
        fetchWithAuth('/api/users/me'),
        fetchWithAuth('/api/settings/notifications'),
        fetchWithAuth('/api/api-keys'),
        fetchWithAuth('/api/webhooks/user'),
        fetchWithAuth('/api/users/me/accounts'),
        fetchWithAuth('/api/integrations/status'),
      ]);

      if (profileRes.status === 401) { await logout(); return; }

      if (profileRes.ok) setProfile((await profileRes.json()).data);
      if (prefsRes.ok) setPrefs((await prefsRes.json()).data.preferences);
      if (keysRes.ok) setApiKeys((await keysRes.json()).data.keys);
      if (hooksRes.ok) setWebhooks((await hooksRes.json()).data.webhooks);
      if (accountsRes.ok) setConnectedAccounts((await accountsRes.json()).data.accounts);
      if (statusesRes.ok) {
        setIntegrationStatuses((await statusesRes.json()).data.integrations);
      }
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

  const markPasswordSet = () => {
    setProfile((current) => current ? { ...current, hasPassword: true } : current);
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

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-display text-2xl tracking-tight">
        Settings
      </h1>

      <Tabs defaultValue={resolvedTab}>
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
          <TabsTrigger value="danger">Danger Zone</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <ProfileCard profile={profile} />
          <AvatarCard profile={profile} />

        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <PasswordCard hasPassword={profile.hasPassword} onPasswordSet={markPasswordSet} />
        </TabsContent>

        <TabsContent value="notifications">
          <NotificationsTab prefs={prefs} onToggle={togglePref} />
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <IntegrationsTab
            integrationStatuses={integrationStatuses}
            apiKeys={apiKeys}
            webhooks={webhooks}
            connectedAccounts={connectedAccounts}
            hasPassword={profile.hasPassword}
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
          <DeleteAccountCard email={profile.email} hasPassword={profile.hasPassword} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
