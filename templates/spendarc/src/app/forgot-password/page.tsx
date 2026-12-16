"use client";

import { useState } from "react";
import Link from "next/link";
import { Zap, ArrowLeft, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SITE_CONFIG } from "@/config/site";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <main id="main-content" className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      {/* Logo */}
      <Link href="/" className="mb-8 flex items-center gap-2 font-bold text-foreground">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
          <Zap className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="text-lg">{SITE_CONFIG.name}</span>
      </Link>

      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 shadow-sm">
        {submitted ? (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-xl font-bold text-foreground">Check your inbox</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              If <strong className="text-foreground">{email}</strong> has an account, you&apos;ll
              receive a password reset link within a few minutes.
            </p>
            <Link href="/login/">
              <Button variant="outline" className="mt-6 w-full">
                Back to sign in
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="text-xl font-bold text-foreground">Reset your password</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter your email address and we&apos;ll send you a reset link.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Work email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <Button type="submit" className="w-full">
                Send reset link
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Remember your password?{" "}
              <Link href="/login/" className="font-medium text-primary underline">
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>

      <p className="mt-8 text-xs text-muted-foreground">
        <Link href="/privacy/" className="hover:underline">Privacy Policy</Link>
        {" · "}
        <Link href="/terms/" className="hover:underline">Terms</Link>
      </p>

      <Link
        href="/"
        className="mt-4 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3 w-3" />
        Back to {SITE_CONFIG.name}
      </Link>
    </main>
  );
}
