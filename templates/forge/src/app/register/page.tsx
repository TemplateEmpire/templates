"use client";

import Link from "next/link";
import { Terminal } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger, heroSlideUp } from "@/lib/animations/smooth";
import { SITE_CONFIG } from "@/lib/site-config";
import { IS_DEMO } from "@/lib/demo";
/* DEMO_CONTENT */

export default function RegisterPage() {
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
        <MotionDiv variants={heroSlideUp} className="mt-8 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-6">
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">Create account</h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">Start building with {SITE_CONFIG.name} for free.</p>

          <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label htmlFor="name" className="block text-xs font-medium text-[var(--text-secondary)]">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Jane Smith"
                className="mt-1.5 block w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus-visible:border-[var(--brand-accent)] focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-[var(--text-secondary)]">
                Work email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="jane@company.com"
                className="mt-1.5 block w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus-visible:border-[var(--brand-accent)] focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-xs font-medium text-[var(--text-secondary)]">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="Min. 8 characters"
                className="mt-1.5 block w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus-visible:border-[var(--brand-accent)] focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-md bg-[var(--brand-accent)] py-2.5 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
            >
              Create account
            </button>
          </form>

          {IS_DEMO && (
            <p className="mt-3 rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-center text-xs text-[var(--text-tertiary)]">
              Preview mode: connect your backend to enable account creation.
            </p>
          )}

          <p className="mt-4 text-xs text-[var(--text-tertiary)]">
            By signing up, you agree to our{" "}
            <Link href="/terms/" className="text-[var(--brand-accent)] underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy/" className="text-[var(--brand-accent)] underline">
              Privacy Policy
            </Link>
            .
          </p>
        </MotionDiv>

        <MotionDiv variants={smoothFadeUp} className="mt-6 text-center">
          <p className="text-sm text-[var(--text-tertiary)]">
            Already have an account?{" "}
            <Link href="/login/" className="text-[var(--brand-accent)] underline">
              Sign in
            </Link>
          </p>
        </MotionDiv>
      </MotionDiv>
    </main>
  );
}
