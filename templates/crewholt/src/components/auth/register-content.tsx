/* DEMO_CONTENT
 * This page contains sample auth UI for demonstration purposes.
 * Wire up to your real auth provider before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, User, Building2, ArrowRight, Loader2, Check, Activity, Zap } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/ui/field-message";
import { FormConsent } from "@/components/ui/form-consent";
import { SITE_CONFIG } from "@/lib/site";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const BENEFITS = [
  "14-day free trial, no credit card",
  "Set up in under 10 minutes",
  "Import your team from CSV or chat tools",
];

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

export function RegisterContent() {
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      if (!firstName.trim() || !lastName.trim()) { setError("Name is required."); return; }
      if (!company.trim()) { setError("Company is required."); return; }
      if (!email.trim()) { setError("Email is required."); return; }
      if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
      setLoading(true);
      setTimeout(() => router.push("/dashboard/"), 1200);
    },
    [firstName, lastName, company, email, password, router],
  );

  return (
    <main id="main-content" className="relative flex min-h-screen items-center justify-center overflow-hidden bg-(--bg-deep) px-6 py-12">
      <div className="hidden dark:block pointer-events-none absolute inset-0">
        <AmbientGlow centre={[0.5, 0.35]} radius={0.55} intensity={0.12} />
      </div>
      <div className="dark:hidden pointer-events-none absolute top-1/4 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-2xl text-(--text-primary)">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-accent)" aria-hidden="true">
              <Activity className="h-4.5 w-4.5 text-(--bg-deep)" strokeWidth={2.5} />
            </span>
            {SITE_CONFIG.name}
          </Link>
          <h1 className="mt-2 text-sm text-(--text-secondary)">Start your free trial</h1>
          <ul className="mt-4 flex flex-col items-center gap-1.5">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-center gap-2 text-sm text-(--text-secondary)">
                <Check className="h-3.5 w-3.5 text-[var(--severity-success)] shrink-0" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/5 bg-(--bg-surface) p-8">
          {error && (
            <div role="alert" className="mb-4 rounded-xl border border-[var(--severity-error)]/20 bg-[var(--severity-error)]/5 px-4 py-2.5 text-sm text-[var(--severity-error)]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="first-name">First name</Label>
                <Input
                  id="first-name"
                  type="text"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => { setFirstName(e.target.value); setError(""); }}
                  placeholder="Jane"
                  leadingIcon={<User className="h-4 w-4" />}
                />
              </div>
              <div>
                <Label htmlFor="last-name">Last name</Label>
                <Input
                  id="last-name"
                  type="text"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => { setLastName(e.target.value); setError(""); }}
                  placeholder="Smith"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                type="text"
                autoComplete="organization"
                value={company}
                onChange={(e) => { setCompany(e.target.value); setError(""); }}
                placeholder="Acme Corp"
                leadingIcon={<Building2 className="h-4 w-4" />}
              />
            </div>

            <div>
              <Label htmlFor="reg-email">Work email</Label>
              <Input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                placeholder="jane@company.com"
                hasError={!!error && !email.trim()}
                aria-describedby={error && !email.trim() ? "reg-email-error" : undefined}
                leadingIcon={<Mail className="h-4 w-4" />}
              />
              {error && !email.trim() ? (
                <FieldError id="reg-email-error">Email is required</FieldError>
              ) : null}
            </div>

            <div>
              <Label htmlFor="reg-password">Password</Label>
              <Input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                placeholder="Min. 8 characters"
                hasError={!!error && password.length < 8}
                aria-describedby={error && password.length < 8 ? "reg-password-error" : undefined}
                leadingIcon={<Lock className="h-4 w-4" />}
                trailingIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="flex h-11 w-11 items-center justify-center text-(--text-tertiary) hover:text-(--text-secondary)"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
              />
              {error && password.length < 8 ? (
                <FieldError id="reg-password-error">Password must be at least 8 characters</FieldError>
              ) : null}
              <PasswordStrength password={password} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-(--bg-deep) transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create free account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <FormConsent purpose="to create your account and provision your workspace" />
          </form>

          {/* "Try Demo" shortcut — demo-only.
              Developer build dead-code-eliminates this block. */}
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
                <Zap className="h-4 w-4" />
                Try Demo, no account needed
              </button>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-sm text-(--text-tertiary)">
          Already have an account?{" "}
          <Link href="/login/" className="text-(--brand-accent-text) underline underline-offset-4 hover:text-(--brand-accent-hover)">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
