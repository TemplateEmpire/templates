"use client";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * The certification badges in the left panel are placeholders, not
 * real assertions about this kit. Replace them with your organisation's
 * actual audited certifications before publishing — unqualified
 * SOC2/ISO27001 claims can create legal liability.
 * See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

import Link from "next/link";
import { Shield, ArrowLeft } from "lucide-react";
import dynamic from "next/dynamic";
import { SITE_CONFIG } from "@/config/site";

const AmbientGlow = dynamic(
  () => import("@/components/ui/ambient-glow").then((m) => ({ default: m.AmbientGlow })),
  { ssr: false },
);

export default function ForgotPasswordPage() {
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
            <Shield className="h-4 w-4 text-primary" />
          </div>
          <span className="text-lg font-semibold">
            Shield<span className="text-primary">Ops</span>
          </span>
        </Link>

        <div className="relative">
          <h2 className="text-2xl font-semibold leading-snug text-foreground mb-3">
            Account recovery
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Enter your registered email address and we&apos;ll send you a secure
            link to reset your password. The link expires after 30 minutes.
          </p>
          <div className="mt-6 space-y-2">
            {[
              "Link expires in 30 minutes",
              "One-time use only",
              "All active sessions remain valid until you change your password",
            ].map((point) => (
              <div key={point} className="flex items-start gap-2 text-xs text-muted-foreground">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {point}
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-4 text-xs text-muted-foreground">
          <span className="badge-low rounded-full px-2 py-0.5">SOC 2-ready</span>
          <span className="badge-low rounded-full px-2 py-0.5">ISO 27001-aligned</span>
          <span>All recovery attempts are audited</span>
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
            <span className="font-semibold">
              Shield<span className="text-primary">Ops</span>
            </span>
          </Link>

          <h1 className="text-2xl font-bold mb-1">Reset your password</h1>
          <p className="text-sm text-muted-foreground mb-8">
            Enter your email and we&apos;ll send you a secure reset link.
          </p>

          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-foreground mb-1.5">
                Work email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                className="w-full rounded-lg border border-border bg-surface-1 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center rounded-lg bg-[var(--brand-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-accent-foreground)] transition-all hover:bg-[var(--brand-accent-hover)] hover:shadow-lg hover:shadow-[0_0_24px_var(--brand-glow)]"
            >
              Send reset link
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/login/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to sign in
            </Link>
          </div>

          <p className="mt-8 text-center text-[10px] text-muted-foreground">
            Protected by {SITE_CONFIG.name} · All recovery attempts are audited and monitored
          </p>
        </div>
      </div>
    </main>
  );
}
