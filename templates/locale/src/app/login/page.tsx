/* DEMO_CONTENT
 * This page contains sample auth UI for demonstration purposes.
 * Wire up to your real auth provider before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2, Check, Shield, Sparkles } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { PasswordStrength } from "@/components/auth/password-strength";
import { PropertyCollage } from "@/components/auth/property-collage";
import { SITE_CONFIG } from "@/lib/site-config";

/** Demo mode shows shortcuts into the dashboard without signing in. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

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
      if (!email.trim()) {
        setError("Email is required.");
        return;
      }
      if (!password.trim()) {
        setError("Password is required.");
        return;
      }
      setLoading(true);
      setTimeout(() => {
        router.push("/dashboard/");
      }, 1200);
    },
    [email, password, router],
  );

  return (
    <main
      id="main-content"
      className="noise-grain relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg-deep)] px-6 py-12"
    >
      {/* Background glow */}
      <div className="hidden dark:block pointer-events-none absolute inset-0">
        <AmbientGlow centre={[0.25, 0.4]} radius={0.55} intensity={0.10} />
      </div>
      <div className="dark:hidden pointer-events-none absolute top-1/4 left-1/4 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-[var(--brand-accent)]/5 blur-[120px]" />

      {/* Split layout: form left, property collage right (desktop only) */}
      <div className="relative grid w-full max-w-6xl gap-10 lg:grid-cols-[minmax(380px,440px)_1fr] lg:gap-16">
        {/* ── Left: form column ─────────────────────────────────────── */}
        <div className="w-full">
          {/* Logo */}
          <div className="mb-8 text-center lg:text-left">
            <Link
              href="/"
              className="inline-block font-display text-2xl font-bold text-[var(--text-primary)]"
            >
              {SITE_CONFIG.name}
              <span className="text-[var(--brand-accent)]">.</span>
            </Link>
            <p className="mt-2 text-sm text-[var(--text-tertiary)]">Sign in to your account</p>
          </div>

          {/* Card */}
          <div className="rounded-2xl border border-white/5 bg-[var(--bg-surface)] p-8">
            {/* SSO row + "or continue with email" divider — demo-only.
                Production builds dead-code-eliminates this entire block. */}
            {IS_DEMO && (
              <>
                <div className="mb-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-white/20"
                  >
                    <Mail aria-hidden="true" className="h-4 w-4" />
                    SSO
                  </button>
                  <button
                    type="button"
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-white/20"
                  >
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                    Code host
                  </button>
                </div>

                <div className="relative mb-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/10" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-tertiary)]">
                      or continue with email
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* Error banner — WCAG 2.2 SC 4.1.3 Status Messages.
                role="alert" implies aria-live="assertive" + atomic so screen
                readers announce the failure as soon as it appears. */}
            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-[var(--severity-error)]/20 bg-[var(--severity-error)]/5 px-4 py-2.5 text-sm text-[var(--severity-error)]"
              >
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    placeholder="you@portfolio.example"
                    className={`w-full rounded-xl border bg-[var(--bg-elevated)] py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] ${
                      error && !email.trim() ? "border-[var(--severity-error)]/50" : "border-white/10"
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="password" className="text-sm font-medium text-[var(--text-secondary)]">
                    Password
                  </label>
                  <Link
                    href="/forgot-password/"
                    className="inline-flex min-h-6 items-center px-1 text-xs text-[var(--brand-accent-text)] hover:text-[var(--brand-accent-hover)]"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="••••••••"
                    className={`w-full rounded-xl border bg-[var(--bg-elevated)] py-2.5 pr-10 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] ${
                      error && !password.trim() ? "border-[var(--severity-error)]/50" : "border-white/10"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-1/2 right-1 -translate-y-1/2 flex h-11 w-11 items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <PasswordStrength password={password} />
              </div>

              {/* Remember me */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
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
                        remember
                          ? "border-[var(--brand-accent)] bg-[var(--brand-accent)]"
                          : "border-white/20 bg-transparent"
                      }`}
                    >
                      {remember && <Check className="h-3 w-3 text-brand-accent-foreground" />}
                    </span>
                  </button>
                  <span aria-hidden="true">Remember me</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-accent)] py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-[var(--brand-accent-hover)] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* "Try Demo" shortcut + trust-signal strip — demo-only.
                Production builds dead-code-eliminates both blocks. */}
            {IS_DEMO && (
              <>
                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/10" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-tertiary)]">
                      or
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    setTimeout(() => router.push("/dashboard/"), 800);
                  }}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--brand-accent)]/30 bg-[var(--brand-accent)]/10 py-2.5 text-sm font-medium text-[var(--brand-accent-text)] transition-colors hover:bg-[var(--brand-accent)]/20 disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  Try the demo: no account needed
                </button>

                <div className="mt-4 flex items-center justify-center gap-4 text-xs text-[var(--text-tertiary)]">
                  <span className="flex items-center gap-1">
                    <Shield className="h-3 w-3" /> 256-bit SSL
                  </span>
                  <span>·</span>
                  <span>SOC 2 ready</span>
                  <span>·</span>
                  <span>GDPR-aligned</span>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <p className="mt-6 text-center text-sm text-[var(--text-tertiary)]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register/"
              className="text-[var(--brand-accent)] underline underline-offset-4 hover:text-[var(--brand-accent-hover)]"
            >
              Create one
            </Link>
          </p>
        </div>

        {/* ── Right: property collage (desktop only) ───────────────── */}
        <div className="hidden lg:block">
          <PropertyCollage />
        </div>
      </div>
    </main>
  );
}
