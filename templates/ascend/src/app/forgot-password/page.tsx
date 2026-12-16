import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Request a password reset link for your Ascend account.",
};

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-(--bg-base) flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-bold text-xl text-(--text-primary)"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-indigo) text-white">
              <GraduationCap className="h-5 w-5" aria-hidden />
            </span>
            Ascend
          </Link>
          <h1 className="mt-5 text-2xl font-bold text-(--text-primary)">Reset your password</h1>
          <p className="mt-1.5 text-sm text-(--text-secondary)">
            Enter your email and we&apos;ll send a reset link.
          </p>
        </div>

        <div className="panel p-6">
          <form className="space-y-4" noValidate>
            <div>
              <label htmlFor="reset-email" className="block text-sm font-medium text-(--text-primary) mb-1.5">
                Work email
              </label>
              <input
                id="reset-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@company.com"
                className="w-full rounded-lg border border-(--border-default) bg-(--bg-surface) px-3.5 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-indigo) focus:outline-none focus:ring-2 focus:ring-(--brand-indigo-muted) transition-colors"
              />
            </div>

            <Button type="submit" className="w-full">
              Send reset link
            </Button>
          </form>

          <div className="mt-5">
            <Link
              href="/login/"
              className="flex items-center justify-center gap-1.5 text-sm text-(--text-secondary) hover:text-(--text-primary) transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
