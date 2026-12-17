'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthForm } from '@/components/forms/auth-form';
import { OAuthButtons, useOAuthProviders } from '@/components/forms/oauth-buttons';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { setMemoryAccessToken } from '@/hooks/use-auth';

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const redirect =
    rawRedirect &&
    rawRedirect.startsWith('/') &&
    !rawRedirect.startsWith('//') &&
    !rawRedirect.includes('://')
      ? rawRedirect
      : '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const providers = useOAuthProviders();

  // Surface a friendly toast for common OAuth error redirects:
  //  - ?oauth=not-configured  (start route — env creds missing)
  //  - ?error=<CODE>          (callback route — exchange or link refused)
  useEffect(() => {
    if (searchParams.get('oauth') === 'not-configured') {
      const provider = searchParams.get('provider');
      const name = provider === 'github' ? 'GitHub' : provider === 'google' ? 'Google' : 'OAuth';
      toast.error(`${name} sign-in is not yet configured for this deployment.`, {
        description: `Set the ${name === 'OAuth' ? 'provider' : name.toUpperCase()}_CLIENT_ID and *_CLIENT_SECRET in your .env (see INSTALLATION.md §OAuth).`,
        duration: 6000,
      });
      return;
    }

    const err = searchParams.get('error');
    if (err) {
      const messages: Record<string, { title: string; description?: string }> = {
        OAUTH_LINK_REQUIRES_LOGIN: {
          title: 'Sign in with your password first',
          description:
            'An account already exists for this email. Sign in with your password, then link the OAuth provider from Account Settings.',
        },
        OAUTH_STATE_MISMATCH: {
          title: 'OAuth session expired',
          description: 'Please try signing in again.',
        },
        OAUTH_EMAIL_NOT_PROVIDED: {
          title: 'OAuth provider did not share an email',
          description:
            'Make your primary email public in your OAuth provider settings, or sign in with email + password instead.',
        },
        OAUTH_PROVIDER_ERROR: {
          title: 'OAuth provider returned an error',
          description: 'Please try again, or sign in with email + password.',
        },
      };
      const m = messages[err] ?? {
        title: 'Sign-in failed',
        description: `Code: ${err}. Please try again, or sign in with email + password.`,
      };
      toast.error(m.title, { description: m.description, duration: 7000 });
    }
    // Only run on first mount of the search params
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async () => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? 'Login failed');

    setMemoryAccessToken(data.data.accessToken);
    toast.success('Logged in successfully');
    router.push(redirect);
  };

  return (
    <AuthForm
      eyebrow="Sign in"
      title={
        <>
          Sign in to your
          <br />
          <span className="italic text-accent">community.</span>
        </>
      }
      description="Enter your credentials to continue."
      submitLabel="Sign in"
      onSubmit={handleLogin}
      afterSubmit={<OAuthButtons providers={providers} mode="signin" />}
      footer={
        <div className="space-y-2">
          <div>
            <Link
              href="/magic-link"
              className="text-sm font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
            >
              Use a magic link instead
            </Link>
          </div>
          <div className="text-xs text-muted-foreground">
            New here?{' '}
            <Link href="/register" className="text-foreground underline underline-offset-4 hover:text-accent">
              Create an account
            </Link>
            <span className="mx-2 text-muted-foreground">·</span>
            <Link href="/forgot-password" className="text-foreground underline underline-offset-4 hover:text-accent">
              Forgot password?
            </Link>
          </div>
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
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </div>
    </AuthForm>
  );
}
