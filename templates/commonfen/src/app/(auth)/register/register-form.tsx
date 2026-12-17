'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthForm } from '@/components/forms/auth-form';
import { OAuthButtons, useOAuthProviders } from '@/components/forms/oauth-buttons';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { setMemoryAccessToken } from '@/hooks/use-auth';

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const providers = useOAuthProviders();

  const handleRegister = async () => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? 'Registration failed');

    setMemoryAccessToken(data.data.accessToken);
    toast.success('Account created. Check your email to verify.');
    router.push('/dashboard');
  };

  return (
    <AuthForm
      eyebrow="Create account"
      title={
        <>
          Start your
          <br />
          <span className="italic text-accent">community.</span>
        </>
      }
      description="Free for the first 100 members. No credit card needed."
      submitLabel="Create account"
      onSubmit={handleRegister}
      afterSubmit={<OAuthButtons providers={providers} mode="signup" />}
      footer={
        <div className="space-y-2">
          <div>
            <Link
              href="/magic-link"
              className="text-sm font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
            >
              Email me a sign-in link instead
            </Link>
          </div>
          <div className="text-xs text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="text-foreground underline underline-offset-4 hover:text-accent">
              Sign in
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          placeholder="What members will see"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          required
        />
      </div>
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
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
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
