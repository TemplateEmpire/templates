/* DEMO_CONTENT
 * This page contains sample auth UI for demonstration purposes.
 * Wire up to your real auth provider before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, ArrowRight, CheckCircle2, Shield, Clock, KeyRound, AlertCircle } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

const SECURITY_TIPS = [
  { icon: KeyRound, text: "Use a unique password with 12+ characters" },
  { icon: Shield, text: "Enable two-factor authentication after reset" },
  { icon: Clock, text: "Reset links expire after 1 hour for security" },
  { icon: AlertCircle, text: "Never share your reset link with anyone" },
];

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <main id="main-content" className="noise-grain relative flex min-h-screen items-center justify-center overflow-hidden bg-(--bg-deep) px-6 py-12">
      <div className="hidden dark:block pointer-events-none absolute inset-0">
        <AmbientGlow centre={[0.5, 0.35]} radius={0.55} intensity={0.12} />
      </div>
      <div className="dark:hidden pointer-events-none absolute top-1/4 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block font-display text-2xl font-bold text-(--text-primary)">
            {SITE_CONFIG.name}<span className="text-(--brand-accent-text)">.</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-tint/5 bg-(--bg-surface) p-8">
          {!submitted ? (
            <div>
                {/* Lock icon */}
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-(--brand-accent)/10">
                  <KeyRound className="h-6 w-6 text-(--brand-accent-text)" />
                </div>
                <h1 className="mb-2 text-center text-xl font-bold text-(--text-primary)">Reset your password</h1>
                <p className="mb-6 text-center text-sm text-(--text-tertiary)">
                  Enter the email address associated with your account and we&apos;ll send you a secure link to reset your password.
                </p>
                <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} className="space-y-4">
                  <div>
                    <label htmlFor="reset-email" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
                      <input
                        id="reset-email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover)"
                  >
                    Send Reset Link
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                {/* Divider */}
                <div className="my-6 h-px bg-tint/5" />

                <p className="mb-3 text-center text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">
                  Security tips
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {SECURITY_TIPS.map((tip) => (
                    <div key={tip.text} className="flex items-start gap-2 rounded-lg bg-(--bg-elevated) p-2.5">
                      <tip.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-(--brand-accent-text)" />
                      <span className="text-xs leading-tight text-(--text-tertiary)">{tip.text}</span>
                    </div>
                  ))}
                </div>
            </div>
          ) : (
            // WCAG 2.2 SC 4.1.3 Status Messages — role="status" announces the
            // reset-link confirmation to assistive tech without stealing focus.
            <div role="status" className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full [background:color-mix(in_srgb,var(--severity-success)_10%,transparent)]">
                  <CheckCircle2 className="h-7 w-7 text-[var(--severity-success)]" />
                </div>
                <h1 className="mb-2 text-xl font-bold text-(--text-primary)">Check your email</h1>
                <p className="mb-4 text-sm text-(--text-tertiary)">
                  We&apos;ve sent a password reset link to your email address. The link will expire in 1&nbsp;hour.
                </p>

                {/* What to do next */}
                <div className="mb-6 space-y-2 text-left">
                  {[
                    "Open your email and click the reset link",
                    "Choose a strong, unique password (12+ characters)",
                    "Enable two-factor authentication for extra security",
                  ].map((step, i) => (
                    <div key={step} className="flex items-center gap-3 rounded-lg bg-(--bg-elevated) px-4 py-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-(--brand-accent)/10 text-xs font-bold text-(--brand-accent-text)">
                        {i + 1}
                      </span>
                      <span className="text-xs text-(--text-secondary)">{step}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="text-sm text-(--brand-accent-text) hover:text-(--brand-accent-hover)"
                  >
                    Didn&apos;t receive it? Send again
                  </button>
                  <p className="text-xs text-(--text-tertiary)">
                    Also check your spam folder. The email comes from <span className="text-(--text-secondary)">noreply@{new URL(SITE_CONFIG.url).hostname}</span>.
                  </p>
                </div>
            </div>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link href="/login/" className="inline-flex items-center gap-1 text-sm text-(--text-tertiary) hover:text-(--text-secondary)">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}

