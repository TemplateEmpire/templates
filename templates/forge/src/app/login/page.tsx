"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Terminal } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { SITE_CONFIG } from "@/lib/site-config";
import { IS_DEMO } from "@/lib/demo";

/* DEMO_CONTENT */

export default function LoginPage() {
  const router = useRouter();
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
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">Sign in</h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">Welcome back. Sign in to your account.</p>

          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (IS_DEMO) {
                // Live demo: route to the dashboard preview without authenticating.
                router.push("/dashboard/");
                return;
              }
              // Production builds: wire your auth provider here before shipping.
              // Form submits a no-op until auth is connected.
            }}
          >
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
                className="mt-1.5 block w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus-visible:border-[var(--brand-accent)] focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Password
                </label>
                <Link href="/forgot-password/" className="text-xs text-[var(--brand-accent)] underline">
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="mt-1.5 block w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus-visible:border-[var(--brand-accent)] focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-md bg-[var(--brand-accent)] py-2.5 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
            >
              Sign in
            </button>
          </form>

          {IS_DEMO && (
            <p className="mt-3 rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-center text-xs text-[var(--text-tertiary)]">
              Live demo: any email and password will sign you into the dashboard preview.
            </p>
          )}

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--border-primary)]" />
            <span className="text-xs text-[var(--text-tertiary)]">or</span>
            <div className="h-px flex-1 bg-[var(--border-primary)]" />
          </div>

          {/* Enterprise sign-in */}
          <button
            type="button"
            className="w-full rounded-md border border-[var(--border-primary)] py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--hover-bg)]"
          >
            Continue with enterprise sign-in
          </button>
        </MotionDiv>

        {/* Footer */}
        <MotionDiv variants={smoothFadeUp} className="mt-6 text-center">
          <p className="text-sm text-[var(--text-tertiary)]">
            Don&apos;t have an account?{" "}
            <Link href="/register/" className="text-[var(--brand-accent)] underline">
              Sign up
            </Link>
          </p>
        </MotionDiv>
      </MotionDiv>
    </main>
  );
}
