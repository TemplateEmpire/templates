'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AuthPanel } from '@/components/forms/auth-form';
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
    return <VerifyEmailError message="This verification link has no token attached." />;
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
          setMessage('Your email is verified.');
          toast.success('Email verified');
        } else {
          setStatus('error');
          setMessage(data.error?.message ?? 'Verification failed');
        }
      } catch {
        setStatus('error');
        setMessage('An unexpected error occurred.');
      }
    };

    verify();
  }, [token]);

  if (status === 'verifying') {
    return (
      <AuthPanel
        eyebrow="One moment"
        title={
          <>
            Verifying your
            <br />
            <span className="italic text-accent">email…</span>
          </>
        }
      >
        <p>This takes a second.</p>
      </AuthPanel>
    );
  }

  if (status === 'success') {
    return (
      <AuthPanel
        eyebrow="Verified"
        title={
          <>
            Your email is
            <br />
            <span className="italic text-accent">confirmed.</span>
          </>
        }
      >
        <p>{message}</p>
        <div>
          <Button asChild size="lg" className="rounded-full">
            <Link href="/dashboard">Go to your community</Link>
          </Button>
        </div>
      </AuthPanel>
    );
  }

  return <VerifyEmailError message={message} />;
}

function VerifyEmailError({ message }: { message: string }) {
  return (
    <AuthPanel
      eyebrow="Verification failed"
      title={
        <>
          We couldn&rsquo;t
          <br />
          <span className="italic text-accent">verify that link.</span>
        </>
      }
    >
      <p>{message}</p>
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
