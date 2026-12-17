"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import { ArrowLeft, CheckCircle2, Mail, HeartPulse, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const reduced = !useMotionSafe();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSubmitted(true);
    }, 1200);
  }

  return (
    <main id="main-content" className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-2 text-xl font-bold text-foreground"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <HeartPulse className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
          </div>
          {SITE_CONFIG.name}
        </Link>

        <AnimatePresence mode="wait">
          {!submitted ? (
            /* ── State 1: Email input ─────────────────────────────── */
            <motion.div
              key="form"
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : -16 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="rounded-2xl border border-border bg-card p-8 shadow-sm"
            >
              <div className="mb-4 flex justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Mail className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
              </div>

              <h2 className="mb-2 text-center text-2xl font-bold text-foreground">
                Reset your password
              </h2>
              <p className="mb-8 text-center text-sm text-muted-foreground">
                Enter your email and we&apos;ll send you a secure reset link.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="forgot-email"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    Email address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@hospital.org"
                    className="h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-transparent focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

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
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" aria-hidden="true" />
                      Sending…
                    </>
                  ) : (
                    "Send reset link"
                  )}
                </button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  href="/login/"
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Back to login
                </Link>
              </div>
            </motion.div>
          ) : (
            /* ── State 2: Success ──────────────────────────────────── */
            <motion.div
              key="success"
              initial={false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="rounded-2xl border border-border bg-card p-8 shadow-sm text-center"
            >
              <div className="mb-6 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/12">
                  <CheckCircle2 className="h-8 w-8 text-primary" aria-hidden="true" />
                </div>
              </div>

              <h2 className="mb-2 text-2xl font-bold text-foreground">
                Check your email
              </h2>
              <p className="mb-1 text-sm text-muted-foreground">
                We sent a password reset link to
              </p>
              <p className="mb-8 text-sm font-semibold text-foreground">{email}</p>

              <a
                href="mailto:"
                className="mb-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-border text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Open email app
              </a>

              <Link
                href="/login/"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to login
              </Link>

              <p className="mt-6 text-xs text-muted-foreground">
                Didn&apos;t receive the email? Check spam or{" "}
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-primary underline"
                >
                  try again
                </button>
              </p>

              <p className="mt-3 flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <Shield className="h-3 w-3 shrink-0" aria-hidden="true" />
                Reset links are single use and expire
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
