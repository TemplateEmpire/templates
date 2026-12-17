'use client';

import { useState, useRef, type FormEvent } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ConsentState } from '@/components/ui/cookie-consent';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import {
  getFirstValidationError,
  validateEmail,
  validateRequired,
} from '@/lib/client-validation';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  avatarUrl: string | null;
  profileVisibility?: 'public' | 'private';
}

const CONSENT_STORAGE_KEY = 'cookie-consent-v1';

// ─── Profile Card ────────────────────────────────────────
export function ProfileCard({ profile }: { profile: UserProfile }) {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [savedEmail, setSavedEmail] = useState(profile.email);
  const [bio, setBio] = useState(profile.bio ?? '');
  const [visibility, setVisibility] = useState<'public' | 'private'>(
    profile.profileVisibility ?? 'public',
  );
  const [loading, setLoading] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    const validationError = getFirstValidationError([
      validateRequired(name, 'Name'),
      validateEmail(normalizedEmail),
    ]);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setLoading(true);
    try {
      const payload: {
        name: string;
        bio?: string;
        email?: string;
        profileVisibility: 'public' | 'private';
      } = {
        name,
        bio: bio || undefined,
        profileVisibility: visibility,
      };

      if (normalizedEmail !== savedEmail) {
        payload.email = normalizedEmail;
      }

      const res = await fetchWithAuth('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message ?? 'Update failed');
      }
      if (data.data) {
        const updated = data.data as UserProfile;
        setName(updated.name);
        setEmail(updated.email);
        setSavedEmail(updated.email);
        setBio(updated.bio ?? '');
        setVisibility(updated.profileVisibility ?? 'public');
      }
      router.refresh();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Information</CardTitle>
        <CardDescription>Update your name, bio, and profile visibility.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="settings-name">Name</Label>
            <Input
              id="settings-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={100}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-email">Email</Label>
            <Input
              id="settings-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              maxLength={255}
            />
            <p id="settings-email-help" className="text-xs text-muted-foreground">
              Changing your email marks it unverified until you complete email verification again.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-bio">Bio</Label>
            <textarea
              id="settings-bio"
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={500}
              placeholder="A short bio about yourself"
            />
            <p className="text-xs text-muted-foreground">{bio.length}/500</p>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Profile visibility</legend>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="radio"
                name="profile-visibility"
                value="public"
                checked={visibility === 'public'}
                onChange={() => setVisibility('public')}
                className="mt-1"
              />
              <span className="text-sm">
                <span className="font-medium">Public</span>
                <span className="block text-muted-foreground">
                  Anyone can view your profile.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="radio"
                name="profile-visibility"
                value="private"
                checked={visibility === 'private'}
                onChange={() => setVisibility('private')}
                className="mt-1"
              />
              <span className="text-sm">
                <span className="font-medium">Private</span>
                <span className="block text-muted-foreground">
                  Only you can view your profile. Others see a not-found page.
                </span>
              </span>
            </label>
          </fieldset>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// ─── Privacy Cards ───────────────────────────────────────
function settingsGpcSignalled(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export function ConsentCard() {
  const { fetchWithAuth } = useAuth();
  const [loading, setLoading] = useState<'accept' | 'reject' | 'reset' | null>(null);

  const writeConsent = async (analytics: boolean, marketing: boolean) => {
    const state: ConsentState = {
      recorded: true,
      analytics,
      marketing,
      recordedAt: new Date().toISOString(),
      source: 'settings',
    };
    const res = await fetchWithAuth('/api/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ analytics, marketing, source: 'settings' }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error?.message ?? 'Failed to update consent');
    }
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Some browsers/private modes block localStorage; the httpOnly cookie above remains the source of truth.
    }
    window.dispatchEvent(new CustomEvent('cookie-consent-change', { detail: state }));
  };

  const handleConsent = async (mode: 'accept' | 'reject') => {
    setLoading(mode);
    try {
      if (mode === 'accept' && settingsGpcSignalled()) {
        await writeConsent(false, false);
        toast.success('Global Privacy Control is enabled; optional cookies remain off');
        return;
      }
      await writeConsent(mode === 'accept', mode === 'accept');
      toast.success(mode === 'accept' ? 'Optional cookies enabled' : 'Optional cookies rejected');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update consent');
    } finally {
      setLoading(null);
    }
  };

  const handleReset = async () => {
    setLoading('reset');
    try {
      const res = await fetchWithAuth('/api/consent', { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message ?? 'Failed to reset consent');
      }
      try {
        window.localStorage.removeItem(CONSENT_STORAGE_KEY);
      } catch {
        // localStorage may be unavailable; the server-side reset already succeeded.
      }
      window.dispatchEvent(new CustomEvent('cookie-consent-reset'));
      toast.success('Cookie banner reset');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to reset consent');
    } finally {
      setLoading(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Privacy Preferences</CardTitle>
        <CardDescription>
          Manage optional analytics and marketing cookies for this browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Essential cookies stay on so the application can sign you in and remember security choices.
          Rejecting optional cookies also records the scaffolded do-not-sell/share preference.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={loading !== null} onClick={() => handleConsent('reject')}>
            {loading === 'reject' ? 'Saving...' : 'Reject Optional'}
          </Button>
          <Button type="button" variant="outline" disabled={loading !== null} onClick={() => handleConsent('accept')}>
            {loading === 'accept' ? 'Saving...' : 'Accept Optional'}
          </Button>
          <Button type="button" variant="outline" disabled={loading !== null} onClick={handleReset}>
            {loading === 'reset' ? 'Resetting...' : 'Reset Preferences'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function DownloadDataCard() {
  const { fetchWithAuth } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const res = await fetchWithAuth('/api/account/export', { method: 'POST' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message ?? 'Export failed');
      }

      const blob = await res.blob();
      const disposition = res.headers.get('content-disposition') ?? '';
      const filenameMatch = disposition.match(/filename="([^"]+)"/);
      const filename = filenameMatch?.[1] ?? `data-export-${new Date().toISOString().slice(0, 10)}.json`;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success('Data export downloaded');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Download My Data</CardTitle>
        <CardDescription>
          Export the personal data linked to your account in machine-readable JSON.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          This calls the DSAR export endpoint and writes a data_export.requested audit event.
        </p>
        <Button type="button" onClick={handleDownload} disabled={loading}>
          {loading ? 'Preparing Export...' : 'Download My Data'}
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Password Card ───────────────────────────────────────
export function PasswordCard() {
  const { fetchWithAuth } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res = await fetchWithAuth('/api/users/me/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message ?? 'Password change failed');
      }
      toast.success('Password changed. You may need to sign in again.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Password change failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change Password</CardTitle>
        <CardDescription>Update your password. You&apos;ll be signed out of other sessions.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleChange} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-password">Current Password</Label>
            <Input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password">New Password</Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={12}
            />
            <p className="text-xs text-muted-foreground">
              Min 12 characters with uppercase, lowercase, number, and symbol
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm New Password</Label>
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? 'Changing...' : 'Change Password'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// ─── Avatar Card ─────────────────────────────────────────
export function AvatarCard({ profile }: { profile: UserProfile }) {
  const { fetchWithAuth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File must be under 2MB');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const res = await fetchWithAuth('/api/users/me/avatar', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message ?? 'Upload failed');
      }

      const data = await res.json();
      setAvatarUrl(data.data.avatarUrl);
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Avatar</CardTitle>
        <CardDescription>Upload a profile picture (JPG, PNG, or WebP, max 2MB).</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt="Avatar"
              width={80}
              height={80}
              unoptimized
              className="w-20 h-20 rounded-full object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-semibold">
              {profile.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
            >
              {loading ? 'Uploading...' : 'Upload Image'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Delete Account Card ─────────────────────────────────
export function DeleteAccountCard({ email }: { email: string }) {
  const { fetchWithAuth, logout } = useAuth();
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDelete = async (e: FormEvent) => {
    e.preventDefault();
    if (confirmation !== email) {
      toast.error('Email does not match');
      return;
    }
    setLoading(true);
    try {
      const res = await fetchWithAuth('/api/users/me', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmEmail: confirmation }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message ?? 'Deletion failed');
      }
      toast.success('Account deleted');
      await logout();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Deletion failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-destructive/50">
      <CardHeader>
        <CardTitle className="text-destructive">Delete Account</CardTitle>
        <CardDescription>
          Permanently delete your account and all associated data. This action cannot be undone.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleDelete} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="delete-confirmation">
              Type <strong>{email}</strong> to confirm
            </Label>
            <Input
              id="delete-confirmation"
              type="email"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder={email}
              required
            />
          </div>
          <Button type="submit" variant="destructive" disabled={loading || confirmation !== email}>
            {loading ? 'Deleting...' : 'Delete My Account'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
