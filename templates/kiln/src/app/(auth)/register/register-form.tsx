'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthForm } from '@/components/forms/auth-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { setMemoryAccessToken } from '@/hooks/use-auth';
import {
  getFirstValidationError,
  validateEmail,
  validatePassword,
  validateRequired,
} from '@/lib/client-validation';

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ name: false, email: false, password: false });
  const nameError = touched.name ? validateRequired(name, 'Name') : null;
  const emailError = touched.email ? validateEmail(email) : null;
  const passwordError = touched.password ? validatePassword(password) : null;

  const handleRegister = async () => {
    const firstError = getFirstValidationError([
      validateRequired(name, 'Name'),
      validateEmail(email),
      validatePassword(password),
    ]);
    if (firstError) {
      setTouched({ name: true, email: true, password: true });
      throw new Error(firstError);
    }

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? 'Registration failed');

    if (data.data.accessToken) {
      setMemoryAccessToken(data.data.accessToken);
      toast.success('Account created!');
      router.push('/dashboard');
      return;
    }

    toast.success('Account created. Check your email to verify before signing in.');
    router.push('/login');
  };

  return (
    <AuthForm
      title="Create Account"
      description="Sign up to get started"
      submitLabel="Create Account"
      onSubmit={handleRegister}
      footer={
        <Link href="/login" className="text-primary hover:underline">
          Already have an account? Sign in
        </Link>
      }
    >
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          placeholder="Your name"
          value={name}
          onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
          onChange={(e) => {
            setName(e.target.value);
            if (!touched.name) setTouched((prev) => ({ ...prev, name: true }));
          }}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? 'name-error' : undefined}
          required
        />
        {nameError && <p id="name-error" className="text-xs text-destructive">{nameError}</p>}
      </div>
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
