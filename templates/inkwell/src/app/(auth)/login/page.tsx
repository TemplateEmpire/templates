'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthForm } from '@/components/forms/auth-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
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
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') && !rawRedirect.includes('://')
      ? rawRedirect
      : '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [providers, setProviders] = useState<{
    google: boolean;
    github: boolean;
    magicLink: boolean;
    selfRegistration: boolean;
  }>({
    google: false,
    github: false,
    magicLink: false,
    selfRegistration: false,
  });

  useEffect(() => {
    fetch('/api/auth/providers')
      .then((r) => r.json())
      .then((d) => setProviders(d.data))
      .catch(() => {});
  }, []);

  const hasOAuth = providers.google || providers.github;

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
      title="Sign In"
      description="Enter your credentials to continue"
      submitLabel="Sign In"
      onSubmit={handleLogin}
      footer={
        <>
          {providers.selfRegistration && (
            <>
              <Link href="/register" className="text-primary hover:underline">
                Create an account
              </Link>
              {' · '}
            </>
          )}
          <Link href="/forgot-password" className="text-primary hover:underline">
            Forgot password?
          </Link>
        </>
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
          required
        />
      </div>

      {hasOAuth && (
        <>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {providers.google && (
              <Button variant="outline" type="button" asChild>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- OAuth starts at an API route and must perform a full document navigation. */}
                <a href="/api/auth/oauth/google">Google</a>
              </Button>
            )}
            {providers.github && (
              <Button variant="outline" type="button" asChild>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- OAuth starts at an API route and must perform a full document navigation. */}
                <a href="/api/auth/oauth/github">GitHub</a>
              </Button>
            )}
          </div>
        </>
      )}

      {providers.magicLink && (
        <div className="text-center">
          <Link href="/magic-link" className="text-sm text-muted-foreground hover:text-primary">
            Sign in with magic link instead
          </Link>
        </div>
      )}
    </AuthForm>
  );
}
