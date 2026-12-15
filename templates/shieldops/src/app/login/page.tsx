"use client";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains placeholder marketing content: a fictional
 * customer testimonial ("Sarah Reed · Acme Security Corp"), the
 * certification badges, and the uptime SLA claim are NOT real
 * assertions about this kit. Replace them with your organisation's
 * actual quotes, audited certifications, and SLA before publishing.
 * See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Eye, EyeOff, ShieldCheck, Zap } from "lucide-react";
import { useState } from "react";
import dynamic from "next/dynamic";
import { SITE_CONFIG, IS_DEMO } from "@/config/site";

const AmbientGlow = dynamic(
  () => import("@/components/ui/ambient-glow").then((m) => ({ default: m.AmbientGlow })),
  { ssr: false },
);

export default function LoginPage() {
  const router = useRouter();
  const [showPw, setShowPw] = useState(false);

  return (
    <main id="main-content" className="min-h-screen flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-card overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="grid-bg absolute inset-0 opacity-50" />
          <div className="hidden dark:block absolute inset-0 h-full w-full">
            <AmbientGlow centre={[0.5, 0.5]} radius={0.5} intensity={0.15} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--brand-glow-whisper)] blur-[100px]" />
        </div>
        <Link href="/" className="relative flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-primary/30 bg-primary/10">
            <Shield className="h-4.5 w-4.5 text-primary" />
          </div>
          <span className="text-lg font-semibold">Shield<span className="text-primary">Ops</span></span>
        </Link>

        {/* DEMO_CONTENT: invented quote and person. Replace with a real, approved one. */}
        <div className="relative">
          <blockquote className="text-2xl font-semibold leading-snug text-foreground mb-6">
            &ldquo;{SITE_CONFIG.name} cut our mean time to detect from 4 hours to under 90 seconds.&rdquo;
          </blockquote>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-surface-3 flex items-center justify-center text-sm font-semibold text-foreground">SR</div>
            <div>
              <div className="text-sm font-medium text-foreground">Sarah Reed</div>
              <div className="text-xs text-muted-foreground">CISO, Acme Security Corp (sample quote)</div>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-4 text-xs text-muted-foreground">
          <span className="badge-low rounded-full px-2 py-0.5">SOC 2-ready</span>
          <span className="badge-low rounded-full px-2 py-0.5">ISO 27001-aligned</span>
          <span>99.9% uptime · last 90 days</span>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
        {/* Entry animation: CSS-first .animate-fade-up (see globals.css). */}
        <div className="animate-fade-up w-full max-w-sm">
          {/* Mobile logo */}
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-primary/30 bg-primary/10">
              <Shield className="h-4 w-4 text-primary" />
            </div>
            <span className="font-semibold">Shield<span className="text-primary">Ops</span></span>
          </Link>

          <h1 className="text-2xl font-bold mb-1">Welcome back</h1>
          <p className="text-sm text-muted-foreground mb-8">Sign in to your security operations dashboard</p>

          {/* SSO — single enterprise-pattern button. Wire your real OIDC /
              SAML provider here before publishing. The single-button form
              matches the rest of the kit's vendor-neutral framing
              (see /register step 3 for the parallel pattern on 2FA). */}
          <div className="mb-6">
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Continue with SSO
            </button>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-background px-3 text-xs text-muted-foreground">or continue with email</span>
            </div>
          </div>

          {IS_DEMO && (
            <div className="rounded-lg border border-info/20 bg-info/5 px-3 py-2 mb-4">
              <p className="text-[11px] text-info">Live demo: any email and password will start the sign-in flow. You&apos;ll be routed through the two-factor preview before the dashboard.</p>
            </div>
          )}

          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              // Demo UI only — in a real integration, authenticate here and
              // route to /two-factor on success.
              router.push("/two-factor/");
            }}
          >
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-foreground mb-1.5">Work email</label>
              <input
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@company.com"
                className="w-full rounded-lg border border-border bg-surface-1 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="text-xs font-medium text-foreground">Password</label>
                <Link href="/forgot-password/" className="inline-flex min-h-6 items-center px-1 text-xs text-info hover:underline">Forgot password?</Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPw ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-border bg-surface-1 px-3.5 py-2.5 pr-10 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label htmlFor="remember" className="flex items-center gap-2 min-h-[28px] cursor-pointer text-xs text-muted-foreground">
              <input
                id="remember"
                name="remember"
                type="checkbox"
                className="h-5 w-5 rounded border-border bg-surface-1 accent-[var(--brand-accent)]"
              />
              <span>Keep me signed in for 30 days</span>
            </label>

            <button
              type="submit"
              className="flex w-full items-center justify-center rounded-lg bg-[var(--brand-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-accent-foreground)] transition-all hover:bg-[var(--brand-accent-hover)] hover:shadow-lg hover:shadow-[0_0_24px_var(--brand-glow)]"
            >
              Sign In
            </button>
          </form>

          {/* Demo bypass button — gated on IS_DEMO so production builds dead-code-
              eliminate it. Routes straight to /dashboard/ without credentials,
              matching the Aria "Explore workspace" pattern. */}
          {IS_DEMO && (
            <>
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-background px-3 text-xs text-muted-foreground">or</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.push("/dashboard/")}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--brand-accent)]"
              >
                <Zap className="h-4 w-4" aria-hidden="true" />
                Explore dashboard demo: no account needed
              </button>
            </>
          )}

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/register/" className="text-foreground font-medium transition-colors hover:text-primary">
              Start free trial
            </Link>
          </p>

          <p className="mt-4 text-center text-[10px] text-muted-foreground">
            Protected by {SITE_CONFIG.name} · All logins are audited and monitored
          </p>
        </div>
      </div>
    </main>
  );
}


