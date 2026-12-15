'use client';

import { useState, useRef, type FormEvent } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import type { ConsentState } from '@/components/ui/cookie-consent';
import {
  getFirstValidationError,
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validateRequired,
} from '@/lib/client-validation';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  avatarUrl: string | null;
  hasPassword: boolean;
}

const CONSENT_STORAGE_KEY = 'cookie-consent-v1';

// ─── Profile Card ────────────────────────────────────────
export function ProfileCard({ profile }: { profile: UserProfile }) {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [savedEmail, setSavedEmail] = useState(profile.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [bio, setBio] = useState(profile.bio ?? '');
  const [loading, setLoading] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const nameError = nameTouched ? validateRequired(name, 'Name') : null;
  const emailError = emailTouched ? validateEmail(email) : null;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const validationError = getFirstValidationError([
      validateRequired(name, 'Name'),
      validateEmail(email),
    ]);
    if (validationError) {
      setNameTouched(true);
      setEmailTouched(true);
      toast.error(validationError);
      return;
    }

    setLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const emailChanged = normalizedEmail !== savedEmail;
      const payload: { name: string; bio?: string; email?: string; currentPassword?: string } = {
        name,
        bio: bio || undefined,
      };
      if (emailChanged) {
        if (!profile.hasPassword) {
          setEmail(savedEmail);
          toast.error('Set a password from the Security tab before changing your email.');
        } else {
          payload.email = normalizedEmail;
          payload.currentPassword = currentPassword;
        }
      }
      const res = await fetchWithAuth('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message ?? 'Update failed');
      }
      const result = (await res.json()) as { data?: UserProfile };
      if (result.data) {
        setName(result.data.name);
        setEmail(result.data.email);
        setSavedEmail(result.data.email);
        setCurrentPassword('');
        setBio(result.data.bio ?? '');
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
        <CardDescription>Update your name, email, and bio.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="settings-name">Name</Label>
            <Input
              id="settings-name"
              value={name}
              onBlur={() => setNameTouched(true)}
              onChange={(e) => {
                setName(e.target.value);
                if (!nameTouched) setNameTouched(true);
              }}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'settings-name-error' : undefined}
              required
              maxLength={100}
            />
            {nameError && <p id="settings-name-error" className="text-xs text-destructive">{nameError}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-email">Email</Label>
            <Input
              id="settings-email"
              type="email"
              value={email}
              onBlur={() => setEmailTouched(true)}
              onChange={(e) => {
                setEmail(e.target.value);
                if (!emailTouched) setEmailTouched(true);
              }}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'settings-email-error settings-email-help' : 'settings-email-help'}
              required
              maxLength={255}
            />
            {emailError && <p id="settings-email-error" className="text-xs text-destructive">{emailError}</p>}
            <p id="settings-email-help" className="text-xs text-muted-foreground">
              {profile.hasPassword
                ? 'Changing your email requires your current password and marks it unverified until you complete email verification again.'
                : 'Set a password from the Security tab before changing your email.'}
            </p>
          </div>
          {profile.hasPassword && email.trim().toLowerCase() !== savedEmail && (
            <div className="space-y-2">
              <Label htmlFor="settings-email-current-password">Current password</Label>
              <Input
                id="settings-email-current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
          )}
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
export function PasswordCard({
  hasPassword,
  onPasswordSet,
}: {
  hasPassword: boolean;
  onPasswordSet?: () => void;
}) {
  const { fetchWithAuth } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const currentPasswordError = hasPassword && touched.currentPassword
    ? validateRequired(currentPassword, 'Current password')
    : null;
  const newPasswordError = touched.newPassword ? validatePassword(newPassword) : null;
  const confirmPasswordError = touched.confirmPassword
    ? validatePasswordConfirmation(newPassword, confirmPassword)
    : null;

  const handleChange = async (e: FormEvent) => {
    e.preventDefault();
    const firstError = getFirstValidationError([
      hasPassword ? validateRequired(currentPassword, 'Current password') : null,
      validatePassword(newPassword),
      validatePasswordConfirmation(newPassword, confirmPassword),
    ]);
    if (firstError) {
      setTouched({ currentPassword: true, newPassword: true, confirmPassword: true });
      toast.error(firstError);
      return;
    }
    setLoading(true);
    try {
      const res = await fetchWithAuth('/api/users/me/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hasPassword ? { currentPassword, newPassword } : { newPassword }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message ?? 'Password change failed');
      }
      toast.success(
        hasPassword
          ? 'Password changed. You may need to sign in again.'
          : 'Password set. You can now use email/password sign-in.',
      );
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTouched({ currentPassword: false, newPassword: false, confirmPassword: false });
      if (!hasPassword) onPasswordSet?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Password change failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{hasPassword ? 'Change Password' : 'Set Password'}</CardTitle>
        <CardDescription>
          {hasPassword
            ? "Update your password. You'll be signed out of other sessions."
            : 'Add a password so this account can use email/password sign-in.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleChange} className="space-y-4">
          {hasPassword && (
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onBlur={() => setTouched((prev) => ({ ...prev, currentPassword: true }))}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (!touched.currentPassword) setTouched((prev) => ({ ...prev, currentPassword: true }));
                }}
                aria-invalid={Boolean(currentPasswordError)}
                aria-describedby={currentPasswordError ? 'current-password-error' : undefined}
                required
              />
              {currentPasswordError && (
                <p id="current-password-error" className="text-xs text-destructive">{currentPasswordError}</p>
              )}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="new-password">New Password</Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onBlur={() => setTouched((prev) => ({ ...prev, newPassword: true }))}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (!touched.newPassword) setTouched((prev) => ({ ...prev, newPassword: true }));
              }}
              aria-invalid={Boolean(newPasswordError)}
              aria-describedby={newPasswordError ? 'new-password-error new-password-help' : 'new-password-help'}
              required
              minLength={12}
            />
            {newPasswordError && (
              <p id="new-password-error" className="text-xs text-destructive">{newPasswordError}</p>
            )}
            <p id="new-password-help" className="text-xs text-muted-foreground">
              Min 12 characters with uppercase, lowercase, number, and symbol
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm New Password</Label>
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (!touched.confirmPassword) setTouched((prev) => ({ ...prev, confirmPassword: true }));
              }}
              aria-invalid={Boolean(confirmPasswordError)}
              aria-describedby={confirmPasswordError ? 'confirm-password-error' : undefined}
              required
            />
            {confirmPasswordError && (
              <p id="confirm-password-error" className="text-xs text-destructive">{confirmPasswordError}</p>
            )}
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? (hasPassword ? 'Changing...' : 'Setting...') : (hasPassword ? 'Change Password' : 'Set Password')}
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
export function DeleteAccountCard({ email, hasPassword }: { email: string; hasPassword: boolean }) {
  const { fetchWithAuth, logout } = useAuth();
  const [confirmation, setConfirmation] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmationTouched, setConfirmationTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const confirmationError = confirmationTouched && confirmation !== email
    ? 'Enter your email exactly to confirm deletion'
    : null;
  const passwordError = hasPassword && passwordTouched
    ? validateRequired(password, 'Current password')
    : null;

  const handleDelete = async (e: FormEvent) => {
    e.preventDefault();
    if (confirmation !== email) {
      toast.error('Email does not match');
      return;
    }
    if (hasPassword && !password) {
      setPasswordTouched(true);
      toast.error('Current password is required');
      return;
    }
    setLoading(true);
    try {
      const res = await fetchWithAuth('/api/users/me', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmEmail: confirmation, password: password || undefined }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message ?? 'Deletion failed');
      }
      toast.success('Account scheduled for deletion');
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
          Schedule your account for deletion. Active credentials are revoked immediately, with permanent removal after the retention window.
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
              onBlur={() => setConfirmationTouched(true)}
              onChange={(e) => {
                setConfirmation(e.target.value);
                if (!confirmationTouched) setConfirmationTouched(true);
              }}
              placeholder={email}
              aria-invalid={Boolean(confirmationError)}
              aria-describedby={confirmationError ? 'delete-confirmation-error' : undefined}
              required
            />
            {confirmationError && (
              <p id="delete-confirmation-error" className="text-xs text-destructive">{confirmationError}</p>
            )}
          </div>
          {hasPassword ? (
            <div className="space-y-2">
              <Label htmlFor="delete-current-password">Current password</Label>
              <Input
                id="delete-current-password"
                type="password"
                value={password}
                onBlur={() => setPasswordTouched(true)}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (!passwordTouched) setPasswordTouched(true);
                }}
                autoComplete="current-password"
                aria-invalid={Boolean(passwordError)}
                aria-describedby={passwordError ? 'delete-current-password-error' : undefined}
                required
              />
              {passwordError && (
                <p id="delete-current-password-error" className="text-xs text-destructive">{passwordError}</p>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Passwordless accounts must use a recent sign-in session. If this request is rejected,
              sign out, sign in with your OAuth provider again, then retry.
            </p>
          )}
          <Button
            type="submit"
            variant="destructive"
            disabled={loading || confirmation !== email || (hasPassword && !password)}
          >
            {loading ? 'Deleting...' : 'Delete My Account'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
