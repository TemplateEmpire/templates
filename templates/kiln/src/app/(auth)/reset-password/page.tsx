'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AuthForm } from '@/components/forms/auth-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { validatePassword } from '@/lib/client-validation';

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [touched, setTouched] = useState(false);
  const passwordError = touched ? validatePassword(password) : null;

  if (!token) {
    return (
      <div className="text-center space-y-4">
        <h2 className="text-xl font-semibold">Invalid Link</h2>
        <p className="text-muted-foreground">
          This password reset link is invalid or has expired.
        </p>
        <Link href="/forgot-password" className="text-primary hover:underline text-sm">
          Request a new link
        </Link>
      </div>
    );
  }

  const handleSubmit = async () => {
    const validationError = validatePassword(password);
    if (validationError) {
      setTouched(true);
      throw new Error(validationError);
    }

    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? 'Reset failed');

    setDone(true);
    toast.success('Password reset successfully!');
  };

  if (done) {
    return (
      <div className="text-center space-y-4">
        <h2 className="text-xl font-semibold">Password Reset</h2>
        <p className="text-muted-foreground">Your password has been updated.</p>
        <Link href="/login" className="text-primary hover:underline text-sm">
          Sign in with your new password
        </Link>
      </div>
    );
  }

  return (
    <AuthForm
      title="Reset Password"
      description="Enter your new password"
      submitLabel="Reset Password"
      onSubmit={handleSubmit}
    >
      <div className="space-y-2">
        <Label htmlFor="password">New Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onBlur={() => setTouched(true)}
          onChange={(e) => {
            setPassword(e.target.value);
            if (!touched) setTouched(true);
          }}
          aria-invalid={Boolean(passwordError)}
          aria-describedby={passwordError ? 'password-error' : 'password-help'}
          required
          minLength={12}
        />
        {passwordError && <p id="password-error" className="text-xs text-destructive">{passwordError}</p>}
        <p id="password-help" className="text-xs text-muted-foreground">
          Min 12 characters with uppercase, lowercase, number, and symbol
        </p>
      </div>
    </AuthForm>
  );
}
