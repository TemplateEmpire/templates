'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AuthForm, AuthPanel } from '@/components/forms/auth-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export function MagicLinkForm() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    const res = await fetch('/api/auth/magic-link/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error?.message ?? 'Request failed');
    }

    setSent(true);
    toast.success('Magic link sent. Check your inbox.');
  };

  if (sent) {
    return (
      <AuthPanel
        eyebrow="Link sent"
        title={
          <>
            Check your
            <br />
            <span className="italic text-accent">email.</span>
          </>
        }
      >
        <p>
          We sent a sign-in link to{' '}
          <span className="font-medium text-foreground">{email}</span>. It
          expires in 15 minutes.
        </p>
        <p>
          <Link
            href="/login"
            className="font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
          >
            Back to sign in
          </Link>
        </p>
      </AuthPanel>
    );
  }

  return (
    <AuthForm
      eyebrow="Magic link"
      title={
        <>
          Sign in without
          <br />
          <span className="italic text-accent">a password.</span>
        </>
      }
      description="We'll email you a one-time link that signs you in. No password needed."
      submitLabel="Send magic link"
      onSubmit={handleSubmit}
      footer={
        <div className="text-xs text-muted-foreground">
          Prefer a password?{' '}
          <Link href="/login" className="text-foreground underline underline-offset-4 hover:text-accent">
            Sign in with password
          </Link>
        </div>
      }
    >
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
      </div>
    </AuthForm>
  );
}
