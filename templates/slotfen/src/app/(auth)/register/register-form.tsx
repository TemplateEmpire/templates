'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthForm } from '@/components/forms/auth-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { setMemoryAccessToken } from '@/hooks/use-auth';

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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
    toast.success('Account created! Please verify your email.');
    router.push('/my-bookings');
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
          onChange={(e) => setName(e.target.value)}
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
          minLength={12}
        />
        <p className="text-xs text-muted-foreground">
          Min 12 characters with uppercase, lowercase, number, and symbol
        </p>
      </div>
    </AuthForm>
  );
}
