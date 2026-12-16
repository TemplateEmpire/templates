"use client";

import { useState } from "react";
import Link from "next/link";
import { Zap, ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ForgotPasswordForm() {
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-[var(--bg-deep)] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-accent-solid)]">
            <Zap size={16} className="text-white" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-bold text-[var(--text-primary)]">Orbit</span>
        </Link>

        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-7">
          {submitted ? (
            <div className="text-center py-4">
              <div className="mx-auto mb-5 h-12 w-12 rounded-full bg-[var(--brand-teal)]/15 flex items-center justify-center">
                <Check size={22} className="text-[var(--brand-teal)]" strokeWidth={2.5} />
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)] mb-2">Check your inbox</h2>
              <p className="text-xs text-[var(--text-secondary)] mb-6 leading-relaxed">
                We sent a reset link to <span className="text-[var(--text-primary)] font-medium">{email}</span>.
                The link expires in 30 minutes.
              </p>
              <Link
                href="/login/"
                className="inline-flex items-center gap-1.5 text-xs text-[var(--brand-accent-text)] underline underline-offset-2"
              >
                <ArrowLeft size={12} />
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-bold text-[var(--text-primary)] mb-1">Reset your password</h1>
              <p className="text-xs text-[var(--text-tertiary)] mb-6">
                Enter your email and we&apos;ll send you a reset link.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Work email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/50 focus:border-[var(--brand-accent)] transition-all"
                  />
                </div>

                <Button type="submit" className="w-full">
                  Send reset link
                </Button>
              </form>

              <div className="mt-4 text-center">
                <Link
                  href="/login/"
                  className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <ArrowLeft size={12} />
                  Back to sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
