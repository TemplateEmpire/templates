"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SITE_CONFIG } from "@/lib/site";

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div
      className="min-h-dvh flex items-center justify-center px-4 py-16"
      style={{ background: "var(--bg-deep)" }}
    >
      <div className="w-full max-w-sm">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center justify-center gap-2 mb-10"
          aria-label={`${SITE_CONFIG.name} home`}
        >
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}
            aria-hidden="true"
          >
            <Building2 size={16} strokeWidth={2.5} />
          </div>
          <span
            className="font-display font-semibold text-lg"
            style={{ color: "var(--text-primary)" }}
          >
            {SITE_CONFIG.name}
          </span>
        </Link>

        <div
          className="rounded-2xl border p-8"
          style={{
            background: "var(--bg-surface)",
            borderColor: "var(--scrim-white-08)",
          }}
        >
          {submitted ? (
            <div className="text-center">
              <CheckCircle2
                size={40}
                className="mx-auto mb-4"
                style={{ color: "var(--status-active-text)" }}
                aria-hidden="true"
              />
              <h1
                className="font-display text-xl font-bold mb-2"
                style={{ color: "var(--text-primary)" }}
              >
                Check your email
              </h1>
              <p className="text-sm mb-8" style={{ color: "var(--text-secondary)" }}>
                We&apos;ve sent a reset link to your address. It expires in 30 minutes.
              </p>
              <Link href="/login/">
                <Button variant="outline" className="w-full">
                  <ArrowLeft size={15} />
                  Back to sign in
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <h1
                className="font-display text-xl font-bold mb-1"
                style={{ color: "var(--text-primary)" }}
              >
                Reset your password
              </h1>
              <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
                Enter your work email and we&apos;ll send you a reset link.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <Label htmlFor="reset-email" className="text-xs mb-1.5">
                    Email address
                  </Label>
                  <Input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@brokerage.com"
                  />
                </div>

                <Button type="submit" className="w-full">
                  Send reset link
                  <ArrowRight size={15} />
                </Button>
              </form>

              <p className="mt-6 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
                Remembered it?{" "}
                <Link href="/login/" style={{ color: "var(--brand-accent-text)" }} className="underline underline-offset-4">
                  Back to sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
