/* DEMO_CONTENT
 * This page contains sample auth UI for demonstration purposes.
 * Wire up to your real auth provider before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2, Check, Shield, Scale, KeyRound } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (navTimerRef.current !== null) clearTimeout(navTimerRef.current); }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      if (!email.trim()) { setError("Email is required."); return; }
      if (!password.trim()) { setError("Password is required."); return; }
      setLoading(true);
      navTimerRef.current = setTimeout(() => {
        router.push("/dashboard/");
      }, 1200);
    },
    [email, password, router],
  );

  const handleDemoLogin = useCallback(() => {
    setLoading(true);
    navTimerRef.current = setTimeout(() => router.push("/dashboard/"), 800);
  }, [router]);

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
          {/* SSO entry — single button keeps the kit provider-agnostic.
           * Wire to your enterprise SAML/OIDC provider before publishing. */}
          <div className="mb-6">
            <button
              type="button"
              className="flex w-full min-h-11 items-center justify-center gap-2 rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm font-medium text-(--text-primary) transition-colors hover:border-tint/20"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              Continue with SSO
            </button>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-tint/10" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-(--bg-surface) px-3 text-xs text-(--text-tertiary)">or continue with email</span>
            </div>
          </div>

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
                  placeholder="you@example.com"
                  className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent) ${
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
                <Link href="/forgot-password/" className="inline-flex min-h-8 items-center px-2 text-xs text-(--brand-accent-text) hover:text-(--brand-accent-hover)">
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
                  className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-10 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent) ${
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
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-(--text-secondary)">
                <button
                  id="login-remember"
                  type="button"
                  role="checkbox"
                  aria-checked={remember}
                  onClick={() => setRemember(!remember)}
                  className="relative flex h-11 w-11 shrink-0 items-center justify-center"
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                      remember ? "border-(--brand-accent) bg-(--brand-accent)" : "border-tint/20 bg-transparent"
                    }`}
                  >
                    {remember && <Check className="h-3 w-3 text-white" />}
                  </span>
                </button>
                <label htmlFor="login-remember">Remember me</label>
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

          {/* Demo Login */}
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
            onClick={handleDemoLogin}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-(--brand-accent)/30 bg-(--brand-accent)/10 py-2.5 text-sm font-medium text-(--brand-accent-text) transition-colors hover:bg-(--brand-accent)/20 disabled:opacity-60"
          >
            <Scale className="h-4 w-4" />
            Try Demo: No account needed
          </button>

          {/* Trust Signals */}
          <div className="mt-4 flex items-center justify-center gap-4 text-xs text-(--text-tertiary)">
            <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> 256-bit SSL</span>
            <span>·</span>
            <span>256-bit AES at rest</span>
            <span>·</span>
            <span>Two-step sign-in</span>
          </div>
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

