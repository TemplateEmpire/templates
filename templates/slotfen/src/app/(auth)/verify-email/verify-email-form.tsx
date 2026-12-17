'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function VerifyEmailForm() {
  return (
    <Suspense>
      <VerifyEmailContent />
    </Suspense>
  );
}

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  if (!token) {
    return <VerifyEmailError message="No verification token provided." />;
  }

  return <VerifyEmailWithToken token={token} />;
}

function VerifyEmailWithToken({ token }: { token: string }) {
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });

        const data = await res.json();

        if (res.ok) {
          setStatus('success');
          setMessage('Your email has been verified!');
          toast.success('Email verified successfully');
        } else {
          setStatus('error');
          setMessage(data.error?.message ?? 'Verification failed');
        }
      } catch {
        setStatus('error');
        setMessage('An unexpected error occurred');
      }
    };

    verify();
  }, [token]);

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">
          {status === 'verifying' && 'Verifying...'}
          {status === 'success' && 'Email Verified'}
          {status === 'error' && 'Verification Failed'}
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <p className="text-muted-foreground">{message}</p>
        {status === 'success' && (
          <Button asChild>
            <Link href="/dashboard">Go to Dashboard</Link>
          </Button>
        )}
        {status === 'error' && (
          <div className="space-y-2">
            <Button variant="outline" asChild>
              <Link href="/login">Back to Sign In</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function VerifyEmailError({ message }: { message: string }) {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Verification Failed</CardTitle>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <p className="text-muted-foreground">{message}</p>
        <div className="space-y-2">
          <Button variant="outline" asChild>
            <Link href="/login">Back to Sign In</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
