/* DEMO_CONTENT
 * This page contains sample auth UI for demonstration purposes.
 * Wire up to your real auth provider before publishing.
 * See CUSTOMIZATION.md for guidance.
 *
 * Layout: split — form on the left, branded berry mood panel on the right
 * (desktop only). Mobile shrinks to a single centered form column.
 */
"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2, Check, ChefHat, Quote } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

/** Demo mode shows shortcuts into the dashboard without signing in. See .env.example. */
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
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < score ? colors[score] : "bg-white/10"}`} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {checks.map((c) => (
          <span key={c.label} className={`flex items-center gap-1 text-xs ${c.pass ? "text-[var(--severity-success)]" : "text-(--text-tertiary)"}`}>
            {c.pass ? <Check className="h-2.5 w-2.5" /> : <span className="inline-block h-2.5 w-2.5 rounded-full border border-white/20" />}
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* Branded berry mood panel — desktop only.
 * Renders a magenta ambient glow plus the brand wordmark, a hospitality
 * tagline, and a fictitious testimonial that reinforces the brand voice. */
function MoodPanel() {
  return (
    <div className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12 xl:p-16">
      {/* Layered ambient glow — pulls the magenta tone forward without
       * fighting the form's contrast on the left column. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <AmbientGlow centre={[0.5, 0.4]} radius={[0.7, 0.55]} intensity={0.28} />
      </div>
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-(--brand-accent)/8 via-transparent to-(--bg-deep)"
        aria-hidden="true"
      />

      {/* Top: brand wordmark */}
      <div className="relative z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-display text-2xl font-bold text-(--text-primary)"
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ background: "var(--brand-accent)", boxShadow: "0 0 24px var(--brand-glow)" }}
            aria-hidden="true"
          >
            <ChefHat className="h-5 w-5 text-(--color-primary-foreground)" strokeWidth={2.5} />
          </span>
          {SITE_CONFIG.name}
          <span className="text-(--brand-accent)">.</span>
        </Link>
      </div>

      {/* Middle: hero copy */}
      <div className="relative z-10 max-w-md">
        <h2
          className="mb-5 font-display font-normal tracking-tight text-(--text-primary)"
          style={{ fontSize: "clamp(2rem, 2.5vw + 0.8rem, 2.6rem)", lineHeight: "1.1" }}
        >
          From mise en place{" "}
          <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
            to closing time.
          </span>
        </h2>
        <p className="text-base text-(--text-secondary) leading-relaxed">
          Reservations, kitchen display, menu, inventory, and staff scheduling, one
          workspace for the team running service.
        </p>
      </div>

      {/* Bottom: lead testimonial echo */}
      <figure className="relative z-10 max-w-md">
        <Quote className="mb-3 h-6 w-6 opacity-30" style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
        <blockquote className="mb-4 font-display italic text-(--text-primary) leading-snug" style={{ fontSize: "clamp(1rem, 1.2vw + 0.4rem, 1.15rem)" }}>
          {/* [DEMO_CONTENT: fictitious testimonial — replace with a real quote before publishing] */}
          &ldquo;{SITE_CONFIG.name} added 18% to our cover-throughput without us adding a single seat.&rdquo;
        </blockquote>
        <figcaption className="flex items-center gap-3">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
            style={{
              background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)",
              color: "var(--brand-accent-text)",
              border: "1px solid var(--brand-accent)",
            }}
          >
            AH
          </span>
          <div>
            <p className="text-sm font-semibold text-(--text-primary)">Astrid Halvorsen (sample quote)</p>
            <p className="text-xs text-(--text-tertiary)">Director of Operations · Beaumont Hospitality</p>
          </div>
        </figcaption>
      </figure>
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
    <main id="main-content" className="noise-grain relative grid min-h-screen overflow-hidden bg-(--bg-deep) lg:grid-cols-2">
      {/* Form column (also hosts mobile background glow) */}
      <div className="relative flex flex-col items-center justify-center px-6 py-12">
        <div className="hidden dark:block pointer-events-none absolute inset-0 lg:hidden">
          <AmbientGlow centre={[0.5, 0.35]} radius={0.55} intensity={0.12} />
        </div>
        <div className="dark:hidden pointer-events-none absolute top-1/4 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[100px] lg:hidden" />

        <div className="relative w-full max-w-md">
          {/* Logo (mobile only — desktop logo lives on the mood panel) */}
          <div className="mb-8 text-center lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2 font-display text-2xl font-bold text-(--text-primary)">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{ background: "var(--brand-accent)" }}
                aria-hidden="true"
              >
                <ChefHat className="h-4 w-4 text-(--color-primary-foreground)" strokeWidth={2.5} />
              </span>
              {SITE_CONFIG.name}<span className="text-(--brand-accent)">.</span>
            </Link>
            <p className="mt-2 text-sm text-(--text-tertiary)">Sign in to your account</p>
          </div>

          {/* Heading (desktop) */}
          <div className="mb-8 hidden lg:block">
            <h1 className="mb-2 font-display text-3xl font-normal tracking-tight text-(--text-primary)">
              Welcome back
            </h1>
            <p className="text-sm text-(--text-tertiary)">Sign in to keep service running.</p>
          </div>

          {/* Card */}
          <div className="rounded-2xl border border-white/5 bg-(--bg-surface) p-8">
            {/* SSO row + "or continue with email" divider — demo-only.
                Production builds dead-code-eliminates this entire block. */}
            {IS_DEMO && (
              <>
                <div className="mb-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm font-medium text-(--text-primary) transition-colors hover:border-white/20"
                  >
                    <Mail aria-hidden="true" className="h-4 w-4" />
                    SSO
                  </button>
                  <button
                    type="button"
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm font-medium text-(--text-primary) transition-colors hover:border-white/20"
                  >
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
                    </svg>
                    Code host
                  </button>
                </div>

                <div className="relative mb-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/10" />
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
                    placeholder="you@venue.com"
                    className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                      error && !email.trim() ? "border-[var(--severity-error)]/50" : "border-white/10"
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
                      error && !password.trim() ? "border-[var(--severity-error)]/50" : "border-white/10"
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
                        remember ? "border-(--brand-accent) bg-(--brand-accent)" : "border-white/20 bg-transparent"
                      }`}
                    >
                      {remember && <Check className="h-3 w-3 text-white" />}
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
                    Sign in
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* "Try Demo" shortcut — demo-only.
                Production builds dead-code-eliminates this block. */}
            {IS_DEMO && (
              <>
                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/10" />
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
                  <ChefHat className="h-4 w-4" />
                  Try the demo: no account needed
                </button>
              </>
            )}
          </div>

          {/* Footer */}
          <p className="mt-6 text-center text-sm text-(--text-tertiary)">
            Don&apos;t have an account?{" "}
            <Link href="/register/" className="text-(--brand-accent) underline underline-offset-4 hover:text-(--brand-accent-hover)">
              Create one
            </Link>
          </p>
        </div>
      </div>

      {/* Mood panel — desktop only */}
      <MoodPanel />
    </main>
  );
}