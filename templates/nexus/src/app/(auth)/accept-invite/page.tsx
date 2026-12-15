'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthForm } from '@/components/forms/auth-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { setMemoryAccessToken } from '@/hooks/use-auth';

export default function AcceptInvitePage() {
  return (
    <Suspense>
      <AcceptInviteContent />
    </Suspense>
  );
}

function AcceptInviteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');

  if (!token) {
    return (
      <div className="space-y-4 text-center">
        <h2 className="text-xl font-semibold">Invalid invitation link</h2>
        <p className="text-muted-foreground">
          This invitation link is missing or has expired.
        </p>
        <Link href="/login" className="text-sm text-primary hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }

  const handleSubmit = async () => {
    const res = await fetch('/api/auth/invite/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ token, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message ?? 'Invitation failed');
    }

    setMemoryAccessToken(data.data.accessToken);
    toast.success('Invitation accepted');
    router.push('/dashboard');
  };

  return (
    <AuthForm
      title="Accept Invitation"
      description="Set your password to activate your admin account"
      submitLabel="Accept Invitation"
      onSubmit={handleSubmit}
    >
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={12}
        />
        <p className="text-xs text-muted-foreground">
          Min 12 characters with uppercase, lowercase, number, and symbol
        </p>
      </div>
    </AuthForm>
  );
}
