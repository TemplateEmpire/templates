/* DEMO_CONTENT
 * This page contains sample auth UI for demonstration purposes.
 * Wire up to your real auth provider before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, ArrowRight, CheckCircle2, Shield, Clock, KeyRound, AlertCircle } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRAND } from "@/lib/tokens";

function hexToRgbTuple(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ];
}
const BRAND_ACCENT_RGB = hexToRgbTuple(BRAND.primary.accent);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_ERROR_ID = "reset-error";

const SECURITY_TIPS = [
  { icon: KeyRound, text: "Use a unique password with 12+ characters" },
  { icon: Shield, text: "Enable two-factor authentication after reset" },
  { icon: Clock, text: "Reset links expire after 1 hour for security" },
  { icon: AlertCircle, text: "Never share your reset link with anyone" },
];

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) {
      setError("Email is required.");
      window.requestAnimationFrame(() => emailRef.current?.focus());
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter a valid email address.");
      window.requestAnimationFrame(() => emailRef.current?.focus());
      return;
    }
    setSubmitted(true);
  }, [email]);

  return (
    <main id="main-content" className="noise-grain relative flex min-h-screen items-center justify-center overflow-hidden bg-(--bg-deep) px-6 py-12">
      <div className="hidden dark:block pointer-events-none absolute inset-0">
        <AmbientGlow color={BRAND_ACCENT_RGB} centre={[0.5, 0.35]} radius={0.55} intensity={0.45} />
      </div>
      <div className="hidden dark:block pointer-events-none absolute top-1/4 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-(--brand-accent) opacity-[0.18] blur-[140px]" />
      <div className="dark:hidden pointer-events-none absolute top-1/4 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block font-display text-2xl font-bold text-(--text-primary)">
            {SITE_CONFIG.name}<span className="text-(--brand-accent)">.</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-white/5 bg-(--bg-surface) p-8">
          {!submitted ? (
            <div>
                {/* Lock icon */}
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-(--brand-accent)/10">
                  <KeyRound className="h-6 w-6 text-(--brand-accent)" />
                </div>
                <h2 className="mb-2 text-center text-xl font-bold text-(--text-primary)">Reset your password</h2>
                <p className="mb-6 text-center text-sm text-(--text-tertiary)">
                  Enter the email address associated with your account and we&apos;ll send you a secure link to reset your password.
                </p>
                {error && (
                  <div id={RESET_ERROR_ID} role="alert" aria-live="assertive" className="mb-4 rounded-xl border border-[var(--severity-error)]/20 bg-[var(--severity-error)]/5 px-4 py-2.5 text-sm text-[var(--severity-error)]">
                    {error}
                  </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div>
                    <label htmlFor="reset-email" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
                      <input
                        ref={emailRef}
                        id="reset-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setError(""); }}
                        aria-invalid={!!error}
                        aria-describedby={error ? RESET_ERROR_ID : undefined}
                        placeholder="you@company.com"
                        className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                          error ? "border-[var(--severity-error)]/50" : "border-white/10"
                        }`}
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-(--bg-deep) transition-colors hover:bg-(--brand-accent-hover)"
                  >
                    Send Reset Link
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                {/* Divider */}
                <div className="my-6 h-px bg-white/5" />

                <p className="mb-3 text-center text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">
                  Security tips
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {SECURITY_TIPS.map((tip) => (
                    <div key={tip.text} className="flex items-start gap-2 rounded-lg bg-(--bg-elevated) p-2.5">
                      <tip.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-(--brand-accent)" />
                      <span className="text-xs leading-tight text-(--text-tertiary)">{tip.text}</span>
                    </div>
                  ))}
                </div>
            </div>
          ) : (
            // WCAG 2.2 SC 4.1.3 Status Messages — role="status" announces the
            // reset-link confirmation to assistive tech without stealing focus.
            <div role="status" className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--severity-success)]/10">
                  <CheckCircle2 className="h-7 w-7 text-[var(--severity-success)]" />
                </div>
                <h2 className="mb-2 text-xl font-bold text-(--text-primary)">Check your email</h2>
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
