"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/config/site";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main id="main-content" className="flex min-h-screen">
      {/* Left panel — form */}
      <div className="flex flex-1 flex-col justify-center px-8 py-12 lg:flex-none lg:w-[480px]">
        <div className="mx-auto w-full max-w-sm">
          {/* Logo */}
          <Link href="/" className="mb-10 flex items-center gap-2 font-bold text-foreground">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <Zap className="h-4 w-4 text-primary-foreground" />
            </div>
            <span>{SITE_CONFIG.name}</span>
          </Link>

          <h1 className="text-2xl font-bold text-foreground">Sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/register/" className="text-primary underline">
              Start free trial
            </Link>
          </p>

          <form className="mt-8 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email">Work email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password/"
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Link href="/dashboard/">
              <Button type="button" className="w-full">Sign in</Button>
            </Link>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-background px-2 text-muted-foreground">or continue with</span>
            </div>
          </div>

          {/* SSO */}
          <Button variant="outline" className="w-full">
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
            </svg>
            Sign in with Google
          </Button>

          <div className="mt-6 text-center">
            <span className="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground">
              SSO (Okta / Azure AD) available on Enterprise
            </span>
          </div>
        </div>
      </div>

      {/* Right panel — decorative */}
      <div className="relative hidden flex-1 overflow-hidden lg:flex">
        {/* Animated gradient background */}
        <div
          className="absolute inset-0"
          style={{
            /* Primary glow → --p-accent-700; secondary teal glow → --chart-teal; base layer below the radial gradients. Use both backgroundImage (for the gradients) and backgroundColor (for the solid base) so the inline-style longhand matches the SSR/CSR React reconciler. */
            backgroundImage:
              "radial-gradient(ellipse 80% 80% at 50% -20%, color-mix(in oklch, var(--p-accent-700) 50%, transparent) 0%, transparent 60%), radial-gradient(ellipse 60% 60% at 80% 80%, color-mix(in oklch, var(--chart-teal) 30%, transparent) 0%, transparent 50%)",
            backgroundColor: "var(--panel-dark)",
          }}
        />
        {/* Grid overlay */}
        <svg className="absolute inset-0 h-full w-full opacity-5" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="auth-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#auth-grid)" />
        </svg>
        {/* WebGL ambient glow (dark) / CSS fallback (light) */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="hidden dark:block h-full">
            <AmbientGlow centre={[0.5, 0.35]} radius={[0.5, 0.45]} intensity={0.18} bg={[0.02, 0.02, 0.04]} />
          </div>
          <div className="dark:hidden">
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-primary/[0.08] blur-[120px]" />
          </div>
        </div>

        {/* Content */}
        <div className="relative flex w-full flex-col items-center justify-center px-12">
          {/* Stats grid */}
          <div className="mb-10 grid grid-cols-2 gap-4 w-full max-w-xs">
            {/* DEMO_CONTENT: facts about the sample product. */}
            {[
              { value: "Live", label: "Spend feed" },
              { value: "Instant", label: "Virtual cards" },
              { value: "Per card", label: "Spend limits" },
              { value: "Two-way", label: "Accounting sync" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-(--text-on-dark)/10 bg-(--surface-on-dark)/5 p-4 text-center backdrop-blur-sm"
              >
                <div className="num text-xl font-bold text-(--text-on-dark)">{s.value}</div>
                <div className="mt-0.5 text-xs text-(--text-on-dark)/50">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Testimonial card */}
          <div className="w-full max-w-xs rounded-2xl border border-(--text-on-dark)/10 bg-(--surface-on-dark)/5 p-6 backdrop-blur-sm">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <blockquote className="text-base font-medium leading-relaxed text-(--text-on-dark)">
              &ldquo;We cut month-end close from 5 days to half a day.&rdquo;
            </blockquote>
            <p className="mt-3 text-sm text-(--text-on-dark)/50">Sarah Chen, CFO at Westmoor Holdings (sample quote)</p>
          </div>

          {/* Feature badges. Only name a certification that your organisation holds. */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {[
              "Single sign-on",
              "Role-based access",
              "Audit log",
            ].map((badge) => (
              <span
                key={badge}
                className="rounded-full border border-(--text-on-dark)/10 bg-(--surface-on-dark)/5 px-3 py-1 text-xs text-(--text-on-dark)/50"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
