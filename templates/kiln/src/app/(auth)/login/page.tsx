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
import {
  getFirstValidationError,
  validateEmail,
  validateRequired,
} from '@/lib/client-validation';

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
/**
 * Hardcoded demo credentials used by the "Try Demo" button.
 *
 * Mirrors the seed defaults in `src/lib/db/seed.ts` so the hosted live preview
 * gets a one-click sign-in when `SEED_PASSWORD` is unset.
 *
 * Limitation: if `NEXT_PUBLIC_DEMO_MODE=true` and a custom `SEED_PASSWORD` is set
 * on the same deployment, the Try Demo button will fail because this
 * password no longer matches the seeded record. That combination is meant only
 * for hosted preview infrastructure; keep them in sync there, or
 * remove the Try Demo button.
 */
const DEMO_EMAIL = 'demo@example.com';
const DEMO_PASSWORD = 'Password123!!';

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
  const [touched, setTouched] = useState({ email: false, password: false });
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
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.data) setProviders(d.data);
      })
      .catch(() => {});
  }, []);

  const hasOAuth = providers.google || providers.github;
  const emailError = touched.email ? validateEmail(email) : null;
  const passwordError = touched.password ? validateRequired(password, 'Password') : null;

  const handleLogin = async (credentials?: { email: string; password: string }) => {
    const loginEmail = credentials?.email ?? email;
    const loginPassword = credentials?.password ?? password;
    const firstError = getFirstValidationError([
      validateEmail(loginEmail),
      validateRequired(loginPassword, 'Password'),
    ]);
    if (firstError) {
      setTouched({ email: true, password: true });
      throw new Error(firstError);
    }

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email: loginEmail, password: loginPassword }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? 'Login failed');

    setMemoryAccessToken(data.data.accessToken);
    toast.success('Logged in successfully');
    router.push(redirect);
  };

  const handleDemoLogin = async () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    try {
      await handleLogin({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Demo login failed');
    }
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
              {' | '}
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
          onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
          onChange={(e) => {
            setEmail(e.target.value);
            if (!touched.email) setTouched((prev) => ({ ...prev, email: true }));
          }}
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? 'email-error' : undefined}
          required
        />
        {emailError && <p id="email-error" className="text-xs text-destructive">{emailError}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
          onChange={(e) => {
            setPassword(e.target.value);
            if (!touched.password) setTouched((prev) => ({ ...prev, password: true }));
          }}
          aria-invalid={Boolean(passwordError)}
          aria-describedby={passwordError ? 'password-error' : undefined}
          required
        />
        {passwordError && <p id="password-error" className="text-xs text-destructive">{passwordError}</p>}
      </div>

      {IS_DEMO && (
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={() => void handleDemoLogin()}
        >
          Try Demo - No account needed
        </Button>
      )}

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
                <a href="/api/auth/oauth/google">Google</a>
              </Button>
            )}
            {providers.github && (
              <Button variant="outline" type="button" asChild>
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
