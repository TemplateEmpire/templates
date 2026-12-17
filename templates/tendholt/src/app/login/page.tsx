/* DEMO_CONTENT
 * This page contains sample auth UI for demonstration purposes.
 * Wire up to your real auth provider before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2, Check, Shield, Zap } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

/**
 * Demo mode shows the sample sign-in buttons and the "Try Demo" shortcut. They are
 * left out of normal builds. Connect your own auth provider in `handleSubmit` below.
 */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ characters", pass: password.length >= 8 },
    { label: "Uppercase", pass: /[A-Z]/.test(password) },
    { label: "Number", pass: /\d/.test(password) },
    { label: "Symbol", pass: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.pass).length;
  const colors = ["bg-[var(--severity-error)]", "bg-[var(--severity-warning)]", "bg-[var(--severity-warning)]", "bg-[var(--severity-success)]", "bg-[var(--severity-success)]"];

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < score ? colors[score] : "bg-tint/10"}`} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {checks.map((c) => (
          <span key={c.label} className={`flex items-center gap-1 text-xs ${c.pass ? "text-[var(--severity-success)]" : "text-(--text-tertiary)"}`}>
            {c.pass ? <Check className="h-2.5 w-2.5" /> : <span className="inline-block h-2.5 w-2.5 rounded-full border border-tint/20" />}
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      if (!email.trim()) { setError("Email is required."); return; }
      if (!password.trim()) { setError("Password is required."); return; }
      setLoading(true);
      setTimeout(() => {
        router.push("/dashboard/");
      }, 1200);
    },
    [email, password, router],
  );

  return (
    <main id="main-content" className="noise-grain relative flex min-h-screen items-center justify-center overflow-hidden bg-(--bg-deep) px-6 py-12">
      {/* Background glow */}
      <div className="hidden dark:block pointer-events-none absolute inset-0">
        <AmbientGlow centre={[0.5, 0.35]} radius={0.55} intensity={0.12} />
      </div>
      <div className="dark:hidden pointer-events-none absolute top-1/4 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block font-display text-2xl font-bold text-(--text-primary)">
            {SITE_CONFIG.name}<span className="text-(--brand-accent-text)">.</span>
          </Link>
          <h1 className="mt-2 text-sm text-(--text-tertiary)">Sign in to your account</h1>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-tint/5 bg-(--bg-surface) p-8">
          {/* SSO row + "or continue with email" divider — demo-only.
              Developer build dead-code-eliminates this entire block. */}
          {IS_DEMO && (
            <>
              <button
                type="button"
                className="mb-6 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm font-medium text-(--text-primary) transition-colors hover:border-tint/20"
              >
                <Shield aria-hidden="true" className="h-4 w-4" />
                Continue with SSO
              </button>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-tint/10" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-(--bg-surface) px-3 text-xs text-(--text-tertiary)">or continue with email</span>
                </div>
              </div>
            </>
          )}

          {/* Error Banner — WCAG 2.2 SC 4.1.3 Status Messages.
              role="alert" implies aria-live="assertive" + atomic so screen
              readers announce the failure as soon as it appears. */}
          {error && (
            <div role="alert" className="mb-4 rounded-xl border border-[var(--severity-error)]/20 bg-[var(--severity-error)]/5 px-4 py-2.5 text-sm text-[var(--severity-error)]">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  placeholder="you@company.com"
                  className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                    error && !email.trim() ? "border-[var(--severity-error)]/50" : "border-tint/10"
                  }`}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium text-(--text-secondary)">
                  Password
                </label>
                <Link href="/forgot-password/" className="inline-flex min-h-6 items-center px-1 text-xs text-(--brand-accent-text) hover:text-(--brand-accent-hover)">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  placeholder="••••••••"
                  className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-10 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                    error && !password.trim() ? "border-[var(--severity-error)]/50" : "border-tint/10"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-1 -translate-y-1/2 flex h-11 w-11 items-center justify-center text-(--text-tertiary) hover:text-(--text-secondary)"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <PasswordStrength password={password} />
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-(--text-secondary)">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={remember}
                  aria-label="Remember me"
                  onClick={() => setRemember(!remember)}
                  className="relative flex h-11 w-11 shrink-0 items-center justify-center"
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                      remember ? "border-(--brand-accent) bg-(--brand-accent)" : "border-tint/20 bg-transparent"
                    }`}
                  >
                    {remember && <Check className="h-3 w-3 text-(--on-accent)" />}
                  </span>
                </button>
                <span aria-hidden="true">Remember me</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* "Try Demo" shortcut + trust-signal strip — demo-only.
              Developer build dead-code-eliminates both blocks. */}
          {IS_DEMO && (
            <>
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-tint/10" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-(--bg-surface) px-3 text-xs text-(--text-tertiary)">or</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setLoading(true); setTimeout(() => router.push("/dashboard/"), 800); }}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-(--brand-accent)/30 bg-(--brand-accent)/10 py-2.5 text-sm font-medium text-(--brand-accent-text) transition-colors hover:bg-(--brand-accent)/20 disabled:opacity-60"
              >
                <Zap className="h-4 w-4" />
                Try Demo: No account needed
              </button>

              <div className="mt-4 flex items-center justify-center gap-4 text-xs text-(--text-tertiary)">
                <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> TLS 1.3</span>
                <span>·</span>
                <span>Continuous monitoring</span>
                <span>·</span>
                <span>GDPR-ready data flows</span>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-sm text-(--text-tertiary)">
          Don&apos;t have an account?{" "}
          <Link href="/register/" className="underline underline-offset-4 text-(--brand-accent-text) hover:text-(--brand-accent-hover)">
            Create one
          </Link>
        </p>
      </div>
    </main>
  );
}
