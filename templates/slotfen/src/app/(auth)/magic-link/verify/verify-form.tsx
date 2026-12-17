'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { setMemoryAccessToken } from '@/hooks/use-auth';
import { toast } from 'sonner';

export function MagicLinkVerifyForm() {
  return (
    <Suspense>
      <MagicLinkVerifyContent />
    </Suspense>
  );
}

function MagicLinkVerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'idle' | 'verifying' | 'error'>('idle');
  const [message, setMessage] = useState('');

  if (!token) {
    return <MagicLinkError message="No magic-link token was provided." />;
  }

  async function confirmSignIn() {
    setStatus('verifying');
    setMessage('');

    try {
      const response = await fetch('/api/auth/magic-link/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token }),
      });
      const data = await response.json();

      if (!response.ok) {
        setStatus('error');
        setMessage(data.error?.message ?? 'This magic link is invalid or expired.');
        return;
      }

      setMemoryAccessToken(data.data.accessToken);
      toast.success('Signed in successfully');
      const destination = data.data.user?.role === 'admin' ? '/dashboard?magic=success' : '/my-bookings?magic=success';
      router.replace(destination);
    } catch {
      setStatus('error');
      setMessage('Unable to verify this magic link. Please request a new one.');
    }
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Confirm sign in</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-center">
        <p className="text-sm text-muted-foreground">
          Continue to complete passwordless sign in. This keeps email security
          scanners from consuming your one-time link before you click it.
        </p>
        {status === 'error' && <p className="text-sm text-destructive">{message}</p>}
        <Button type="button" onClick={confirmSignIn} disabled={status === 'verifying'}>
          {status === 'verifying' ? 'Signing in...' : 'Sign in with magic link'}
        </Button>
        <div>
          <Link href="/magic-link" className="text-sm text-primary hover:underline">
            Request a new link
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function MagicLinkError({ message }: { message: string }) {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Invalid magic link</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-center">
        <p className="text-sm text-muted-foreground">{message}</p>
        <Button variant="outline" asChild>
          <Link href="/magic-link">Request a new link</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
