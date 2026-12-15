"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/ui/logo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <main id="main-content" className="min-h-screen bg-(--bg) flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <Logo className="mb-8" />

        {!sent ? (
          <>
            <h1 className="font-display font-extrabold text-3xl text-(--fg) mb-2">
              Forgot password?
            </h1>
            <p className="text-sm text-(--muted-fg) mb-8">
              No worries, enter your email and we&apos;ll send a reset link.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-(--fg) mb-1.5"
                >
                  Email address
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@startup.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" size="lg">
                Send reset link
              </Button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-(--accent) flex items-center justify-center mx-auto mb-5">
              <Mail size={28} className="text-(--primary)" />
            </div>
            <h1 className="font-display font-extrabold text-3xl text-(--fg) mb-3">
              Check your email
            </h1>
            <p className="text-(--muted-fg) text-sm mb-8">
              We&apos;ve sent a password reset link to{" "}
              <strong className="text-(--fg)">{email}</strong>. Check your inbox and follow
              the instructions.
            </p>
            <p className="text-xs text-(--muted-fg)">
              Didn&apos;t receive it? Check your spam folder or{" "}
              <button
                onClick={() => setSent(false)}
                className="text-(--primary) underline font-medium"
              >
                try again
              </button>
              .
            </p>
          </div>
        )}

        <div className="mt-8">
          <Link
            href="/login/"
            className="flex items-center gap-1.5 text-sm text-(--muted-fg) hover:text-(--fg) transition-colors"
          >
            <ArrowLeft size={16} />
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
