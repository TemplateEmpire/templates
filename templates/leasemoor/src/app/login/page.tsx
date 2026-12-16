"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, ArrowRight, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SITE_CONFIG } from "@/lib/site";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div
      className="min-h-dvh flex items-center justify-center px-4 py-16"
      style={{ background: "var(--bg-deep)" }}
    >
      <div className="w-full max-w-sm">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center justify-center gap-2 mb-10"
          aria-label={`${SITE_CONFIG.name} home`}
        >
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}
            aria-hidden="true"
          >
            <Building2 size={16} strokeWidth={2.5} />
          </div>
          <span
            className="font-display font-semibold text-lg"
            style={{ color: "var(--text-primary)" }}
          >
            {SITE_CONFIG.name}
          </span>
        </Link>

        {/* Card */}
        <div
          className="rounded-2xl border p-8"
          style={{
            background: "var(--bg-surface)",
            borderColor: "oklch(1 0 0 / 0.08)",
          }}
        >
          <h1
            className="font-display text-xl font-bold mb-1"
            style={{ color: "var(--text-primary)" }}
          >
            Welcome back
          </h1>
          <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
            Sign in to your Leasemoor account
          </p>

          {/* Google OAuth button */}
          <button
            type="button"
            className="w-full flex items-center justify-center gap-3 rounded-xl border py-2.5 text-sm font-medium transition-colors mb-4"
            style={{
              background: "var(--bg-elevated)",
              borderColor: "oklch(1 0 0 / 0.10)",
              color: "var(--text-primary)",
            }}
            aria-label="Continue with Google"
          >
            {/* Google icon inline SVG */}
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" />
              <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
              <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" />
              <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="relative flex items-center gap-3 my-4">
            <div className="flex-1 h-px" style={{ background: "oklch(1 0 0 / 0.08)" }} />
            <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>
              or email
            </span>
            <div className="flex-1 h-px" style={{ background: "oklch(1 0 0 / 0.08)" }} />
          </div>

          {/* Form */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="space-y-4"
            noValidate
          >
            <div>
              <Label htmlFor="login-email" className="text-xs mb-1.5">
                Email address
              </Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@brokerage.com"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <Label htmlFor="login-password" className="mb-0 text-xs">
                  Password
                </Label>
                <Link
                  href="/forgot-password/"
                  className="text-xs underline underline-offset-4"
                  style={{ color: "var(--brand-accent-text)" }}
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="••••••••"
                trailingIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                }
              />
            </div>

            <Button type="submit" className="w-full mt-2">
              Sign in
              <ArrowRight size={15} />
            </Button>
          </form>

          <p className="mt-6 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
            Don&apos;t have an account?{" "}
            <Link href="/register/" style={{ color: "var(--brand-accent-text)" }} className="underline underline-offset-4">
              Start free trial
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs" style={{ color: "var(--text-tertiary)" }}>
          By signing in you agree to our{" "}
          <Link href="/terms/" className="underline underline-offset-4" style={{ color: "var(--text-secondary)" }}>
            Terms
          </Link>{" "}
          &amp;{" "}
          <Link href="/privacy/" className="underline underline-offset-4" style={{ color: "var(--text-secondary)" }}>
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
