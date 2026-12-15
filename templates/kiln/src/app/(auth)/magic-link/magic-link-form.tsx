'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AuthForm } from '@/components/forms/auth-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { validateEmail } from '@/lib/client-validation';

export function MagicLinkForm() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [touched, setTouched] = useState(false);
  const emailError = touched ? validateEmail(email) : null;

  const handleSubmit = async () => {
    const validationError = validateEmail(email);
    if (validationError) {
      setTouched(true);
      throw new Error(validationError);
    }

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
    toast.success('Check your email for the magic link!');
  };

  if (sent) {
    return (
      <div className="text-center space-y-4">
        <h2 className="text-xl font-semibold">Check your email</h2>
        <p className="text-muted-foreground">
          We sent a sign-in link to <strong>{email}</strong>. It expires in 15 minutes.
        </p>
        <Link href="/login" className="text-primary hover:underline text-sm">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <AuthForm
      title="Magic Link"
      description="Sign in without a password"
      submitLabel="Send Magic Link"
      onSubmit={handleSubmit}
      footer={
        <Link href="/login" className="text-primary hover:underline">
          Sign in with password instead
        </Link>
      }
    >
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onBlur={() => setTouched(true)}
          onChange={(e) => {
            setEmail(e.target.value);
            if (!touched) setTouched(true);
          }}
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? 'email-error' : undefined}
          required
        />
        {emailError && <p id="email-error" className="text-xs text-destructive">{emailError}</p>}
      </div>
    </AuthForm>
  );
}
