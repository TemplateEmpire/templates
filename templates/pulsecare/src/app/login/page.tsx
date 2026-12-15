"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import Image from "next/image";
import { Eye, EyeOff, Lock, Shield, CheckCircle2 } from "lucide-react";
import { brandWordmark, cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

const WORDMARK = brandWordmark(SITE_CONFIG.name);

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);


  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      router.push("/dashboard");
    }, 800);
  }

  return (
    <main id="main-content" className="flex min-h-screen">
      {/* ── Left: branding panel ──────────────────────────────────── */}
      <div
        className="relative hidden overflow-hidden lg:flex lg:w-[45%] flex-col items-center justify-center bg-gradient-to-br from-primary to-[var(--p-accent-400)] dark:bg-[var(--bg-deep)] dark:from-transparent dark:to-transparent p-12"
      >
        <div className="pointer-events-none absolute inset-0 dark:hidden">
          <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        </div>

        <div className="relative z-10 flex max-w-sm flex-col items-center text-center text-white dark:text-foreground">
          <div className="mb-6">
            <Image src="/logo.png" alt="" width={87} height={80} className="h-12 w-auto" aria-hidden="true" />
          </div>
          <h1 className="mb-2 text-3xl font-bold tracking-tight">{SITE_CONFIG.name}</h1>
          <p className="mb-10 text-base leading-relaxed text-white/85 dark:text-muted-foreground">
            The clinical portal your patients will trust
          </p>
          <div className="w-full space-y-3">
            {[
              SITE_CONFIG.compliance.hipaaEnabled
                ? { Icon: Shield, label: "HIPAA Compliant", sub: "End-to-end encrypted PHI" }
                : null,
              SITE_CONFIG.compliance.soc2Enabled
                ? { Icon: CheckCircle2, label: "SOC 2 Type II Certified", sub: "Independently audited annually" }
                : null,
              { Icon: Lock, label: "HL7 FHIR R4 Ready", sub: "Native EHR interoperability" },
            ].filter((item): item is NonNullable<typeof item> => item !== null).map(({ Icon, label, sub }) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-xl bg-white/15 dark:bg-card dark:border dark:border-border px-4 py-3 text-left backdrop-blur-sm"
              >
                <Icon className="h-5 w-5 shrink-0 text-white/80 dark:text-primary" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold">{label}</div>
                  <div className="text-xs text-white/70 dark:text-muted-foreground">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right: form panel ─────────────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center bg-background p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <Image src="/logo.png" alt="" width={87} height={80} className="h-8 w-auto" aria-hidden="true" />
            <span className="text-xl font-bold text-foreground">{WORDMARK.lead}<span className="text-primary">{WORDMARK.accent}</span></span>
          </div>

          <h2 className="mb-1 text-2xl font-bold text-foreground">
            Sign in to {SITE_CONFIG.name}
          </h2>
          <p className="mb-8 text-sm text-muted-foreground">
            Access your clinical portal
          </p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@hospital.org"
                className="h-11 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-transparent focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-password" className="text-sm font-medium text-foreground">
                  Password
                </label>
                <Link
                  href="/forgot-password/"
                  className="text-xs text-primary underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-lg border border-border bg-card px-3.5 pr-11 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-transparent focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-border accent-primary"
              />
              <span className="text-sm text-muted-foreground">
                Remember me for 30 days
              </span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                "flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary",
                "text-sm font-semibold text-primary-foreground",
                "transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60",
              )}
            >
              {isLoading ? (
                <>
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground"
                    aria-hidden="true"
                  />
                  Signing in…
                </>
              ) : (
                `Sign in to ${SITE_CONFIG.name}`
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">Or continue with</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* SSO button */}
          <button
            type="button"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-card text-sm font-medium transition-colors hover:bg-muted"
          >
            <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Continue with SSO</span>
          </button>

          {/* HIPAA notice */}
          <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Shield className="h-3 w-3 shrink-0" aria-hidden="true" />
            Protected by HIPAA-compliant encryption
          </p>

          {/* Register link */}
          <p className="mt-6 text-center text-sm text-muted-foreground">
            New to {SITE_CONFIG.name}?{" "}
            <Link href="/register/" className="font-medium text-primary underline">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
