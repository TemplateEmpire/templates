'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AuthForm, AuthPanel } from '@/components/forms/auth-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <AuthPanel
        eyebrow="Invalid link"
        title={
          <>
            This link is
            <br />
            <span className="italic text-accent">no longer valid.</span>
          </>
        }
      >
        <p>Reset links expire after 15 minutes. Request a new one below.</p>
        <p>
          <Link
            href="/forgot-password"
            className="font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
          >
            Request a new link
          </Link>
        </p>
      </AuthPanel>
    );
  }

  const handleSubmit = async () => {
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? 'Reset failed');

    setDone(true);
    toast.success('Password reset. You can sign in now.');
  };

  if (done) {
    return (
      <AuthPanel
        eyebrow="Password reset"
        title={
          <>
            All set. Sign in
            <br />
            <span className="italic text-accent">with your new password.</span>
          </>
        }
      >
        <p>
          <Link
            href="/login"
            className="font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
          >
            Continue to sign in
          </Link>
        </p>
      </AuthPanel>
    );
  }

  return (
    <AuthForm
      eyebrow="New password"
      title={
        <>
          Choose a new
          <br />
          <span className="italic text-accent">password.</span>
        </>
      }
      description="This replaces your old password. Pick something you can remember."
      submitLabel="Reset password"
      onSubmit={handleSubmit}
    >
      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
          minLength={12}
        />
        <p className="text-xs text-muted-foreground">
          Min 12 characters with uppercase, lowercase, number, and symbol.
        </p>
      </div>
    </AuthForm>
  );
}
