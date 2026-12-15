'use client';

/* "use client" remains because of the password-visibility useState. The
   Motion imports previously used for variants+staggerChildren mount
   orchestration have been removed; the stagger is driven by CSS
   `animate-fade-up` with inline `animationDelay`. */
import Image from 'next/image';
import Link from 'next/link';
import { Shield, Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { SITE_CONFIG } from "@/config/site";

export default function PortalLoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main id="main-content" className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo + heading */}
        <div className="animate-fade-up text-center">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-6">
            <Image
              src="/logo.png"
              alt={SITE_CONFIG.name}
              width={40}
              height={40}
              className="h-10 w-10 rounded-xl object-contain"
            />
            <span className="font-display font-semibold text-xl text-foreground">
              {SITE_CONFIG.name}
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-foreground font-display">
            Patient Portal Sign In
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            Access your health records, appointments, and messages.
          </p>
        </div>

        {/* Form */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card p-6 space-y-5"
          style={{ animationDelay: '70ms' }}
        >
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5" htmlFor="email">
              Email address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <input
                id="email"
                type="email"
                placeholder="eleanor@example.com"
                autoComplete="email"
                className="w-full h-11 rounded-lg border border-border bg-input pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-foreground" htmlFor="password">
                Password
              </label>
              <Link href="/forgot-password/" className="text-xs text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full h-11 rounded-lg border border-border bg-input pl-10 pr-12 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-0 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          {/* Sign in button */}
          <Link
            href="/portal/"
            className="flex items-center justify-center w-full h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            Sign in
          </Link>
        </div>

        {/* Register link */}
        <p
          className="animate-fade-up text-center text-sm text-muted-foreground"
          style={{ animationDelay: '140ms' }}
        >
          Don&apos;t have an account?{' '}
          <Link href="/register/" className="text-primary font-medium hover:underline">
            Register with your patient ID
          </Link>
        </p>

        {/* Trust badges */}
        <div
          className="animate-fade-up flex items-center justify-center gap-4"
          style={{ animationDelay: '210ms' }}
        >
          {SITE_CONFIG.compliance.hipaaEnabled && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Shield className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              HIPAA Compliant
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Lock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            256-bit Encrypted
          </span>
        </div>
      </div>
    </main>
  );
}
