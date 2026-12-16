import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Ascend account.",
};

export default function LoginPage() {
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
          <h1 className="mt-5 text-2xl font-bold text-(--text-primary)">Welcome back</h1>
          <p className="mt-1.5 text-sm text-(--text-secondary)">
            Sign in to continue learning
          </p>
        </div>

        {/* Form card */}
        <div className="panel p-6">
          <form className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-(--text-primary) mb-1.5"
              >
                Work email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@company.com"
                className="w-full rounded-lg border border-(--border-default) bg-(--bg-surface) px-3.5 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-indigo) focus:outline-none focus:ring-2 focus:ring-(--brand-indigo-muted) transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-(--text-primary)"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password/"
                  className="text-xs text-(--brand-accent-text) underline underline-offset-2"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="w-full rounded-lg border border-(--border-default) bg-(--bg-surface) px-3.5 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-indigo) focus:outline-none focus:ring-2 focus:ring-(--brand-indigo-muted) transition-colors"
              />
            </div>

            <Button type="submit" className="w-full mt-2">
              Sign in
            </Button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-sm text-(--text-secondary)">
              Don&apos;t have an account?{" "}
              <Link href="/register/" className="text-(--brand-accent-text) underline underline-offset-2 font-medium">
                Start free trial
              </Link>
            </p>
          </div>
        </div>

        {/* Demo shortcut */}
        <div className="mt-5 text-center">
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/">Skip to dashboard demo →</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
