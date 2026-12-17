"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setSent(true);
      setLoading(false);
    }, 700);
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-4 text-center py-4">
        <CheckCircle2 className="size-12 text-[var(--stock-healthy)]" aria-hidden="true" />
        <h2 className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-xl)" }}>
          Check your inbox
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          We sent a reset link to <strong className="text-[var(--text-primary)]">{email}</strong>.
          Check your spam folder if it doesn&apos;t arrive within a few minutes.
        </p>
        <Link
          href="/login/"
          className="flex items-center gap-1 text-sm text-[var(--accent-text)] underline underline-offset-2 mt-2"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <p className="text-sm text-[var(--text-secondary)]">
        Enter your account email and we&apos;ll send a password reset link.
      </p>

      <div className="space-y-1.5">
        <label
          htmlFor="forgot-email"
          className="block text-sm font-medium text-[var(--text-primary)]"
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
          placeholder="fleet@example.com"
          className={cn(
            "w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] transition-colors",
            "focus:outline-none focus:border-[var(--border-focus)] focus:ring-1 focus:ring-[var(--border-focus)]",
          )}
        />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Sending…" : "Send reset link"}
        {!loading && <ArrowRight className="size-4" aria-hidden="true" />}
      </Button>

      <p className="text-center text-sm text-[var(--text-tertiary)]">
        Remembered it?{" "}
        <Link href="/login/" className="text-[var(--accent-text)] underline underline-offset-2">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
