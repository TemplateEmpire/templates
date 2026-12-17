'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AuthForm, AuthPanel } from '@/components/forms/auth-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error?.message ?? 'Request failed');
    }

    setSent(true);
    toast.success('If an account exists, a reset link has been sent.');
  };

  if (sent) {
    return (
      <AuthPanel
        eyebrow="Reset sent"
        title={
          <>
            Check your
            <br />
            <span className="italic text-accent">email.</span>
          </>
        }
      >
        <p>
          If an account with that email exists, we sent a password reset link.
          It expires in 15 minutes.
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
      eyebrow="Forgot password"
      title={
        <>
          Let&rsquo;s get you
          <br />
          <span className="italic text-accent">back in.</span>
        </>
      }
      description="Enter your email and we'll send a reset link."
      submitLabel="Send reset link"
      onSubmit={handleSubmit}
      footer={
        <div className="text-xs text-muted-foreground">
          Remembered it?{' '}
          <Link href="/login" className="text-foreground underline underline-offset-4 hover:text-accent">
            Back to sign in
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
