"use client";

import Link from "next/link";
import { Terminal, ArrowLeft } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { SITE_CONFIG } from "@/lib/site-config";
/* DEMO_CONTENT */

export default function ForgotPasswordPage() {
  return (
    <main id="main-content" className="flex min-h-screen items-center justify-center px-4">
      <MotionDiv variants={smoothStagger} initial="hidden" animate="visible" className="w-full max-w-sm">
        {/* Logo */}
        <MotionDiv variants={smoothFadeUp} className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-[var(--text-primary)]">
            <Terminal className="h-5 w-5 text-[var(--brand-accent)]" />
            <span className="text-sm font-semibold tracking-tight">{SITE_CONFIG.name}</span>
          </Link>
        </MotionDiv>

        {/* Card */}
        <MotionDiv variants={smoothFadeUp} className="mt-8 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-6">
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">Reset password</h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">Enter your email and we&apos;ll send you a reset link.</p>

          <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-[var(--text-secondary)]">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                className="mt-1.5 block w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-accent)]"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-md bg-[var(--brand-accent)] py-2.5 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
            >
              Send reset link
            </button>
          </form>

          <p className="mt-3 rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-center text-xs text-[var(--text-tertiary)]">
            Preview mode - connect your backend to enable password reset emails.
          </p>
        </MotionDiv>

        <MotionDiv variants={smoothFadeUp} className="mt-6 text-center">
          <Link
            href="/login/"
            className="inline-flex items-center gap-1.5 text-sm text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-secondary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </MotionDiv>
      </MotionDiv>
    </main>
  );
}
