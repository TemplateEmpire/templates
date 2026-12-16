'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Leaf, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTheme } from '@/components/providers';
import { SITE_CONFIG } from '@/config/site';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { theme, toggleTheme } = useTheme();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Logo + theme toggle */}
      <header className="flex items-center justify-between p-6">
        <Link href="/" className="inline-flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
          <Leaf className="h-6 w-6" />
          <span className="font-semibold text-lg font-sans">{SITE_CONFIG.name}</span>
        </Link>
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="flex min-h-11 min-w-11 h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </header>

      {/* Centered card */}
      <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="animate-fade-up w-full max-w-md">
          <div className="bg-card rounded-xl shadow-sm border border-border p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-card-foreground font-sans">Welcome back</h1>
              <p className="text-muted-foreground text-sm mt-1">Sign in to your {SITE_CONFIG.name} account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-sm font-medium text-foreground">Work email</label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="text-sm font-medium text-foreground">Password</label>
                  <Link href="/forgot-password/" className="text-xs text-primary hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>

              <Button type="submit" className="w-full" size="lg">
                Sign in
              </Button>
            </form>

            {/* Divider */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-card px-2 text-muted-foreground">or</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <Button variant="outline" className="w-full" size="default" type="button">
                Continue with SSO
              </Button>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-5">
            Don&apos;t have an account?{' '}
            <Link href="/register/" className="text-primary font-medium hover:underline">
              Start free →
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
