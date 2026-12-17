import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Create account",
  description: "Start your 14-day free trial on Ascend. No credit card required.",
};

export default function RegisterPage() {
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
          <h1 className="mt-5 text-2xl font-bold text-(--text-primary)">Create your account</h1>
          <p className="mt-1.5 text-sm text-(--text-secondary)">
            14-day free trial · No credit card required
          </p>
        </div>

        <div className="panel p-6">
          <form className="space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="first-name" className="block text-sm font-medium text-(--text-primary) mb-1.5">
                  First name
                </label>
                <input
                  id="first-name"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  required
                  placeholder="Alex"
                  className="w-full rounded-lg border border-(--border-default) bg-(--bg-surface) px-3.5 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-indigo) focus:outline-none focus:ring-2 focus:ring-(--brand-indigo-muted) transition-colors"
                />
              </div>
              <div>
                <label htmlFor="last-name" className="block text-sm font-medium text-(--text-primary) mb-1.5">
                  Last name
                </label>
                <input
                  id="last-name"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  required
                  placeholder="Jordan"
                  className="w-full rounded-lg border border-(--border-default) bg-(--bg-surface) px-3.5 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-indigo) focus:outline-none focus:ring-2 focus:ring-(--brand-indigo-muted) transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="work-email" className="block text-sm font-medium text-(--text-primary) mb-1.5">
                Work email
              </label>
              <input
                id="work-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@company.com"
                className="w-full rounded-lg border border-(--border-default) bg-(--bg-surface) px-3.5 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-indigo) focus:outline-none focus:ring-2 focus:ring-(--brand-indigo-muted) transition-colors"
              />
            </div>

            <div>
              <label htmlFor="company" className="block text-sm font-medium text-(--text-primary) mb-1.5">
                Company name
              </label>
              <input
                id="company"
                name="company"
                type="text"
                autoComplete="organization"
                required
                placeholder="Acme Corp"
                className="w-full rounded-lg border border-(--border-default) bg-(--bg-surface) px-3.5 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-indigo) focus:outline-none focus:ring-2 focus:ring-(--brand-indigo-muted) transition-colors"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-(--text-primary) mb-1.5">
                Password
              </label>
              <input
                id="reg-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                placeholder="Min. 8 characters"
                className="w-full rounded-lg border border-(--border-default) bg-(--bg-surface) px-3.5 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-indigo) focus:outline-none focus:ring-2 focus:ring-(--brand-indigo-muted) transition-colors"
              />
            </div>

            <p className="text-[11px] text-(--text-tertiary) leading-relaxed">
              By signing up you agree to our{" "}
              <Link href="/terms/" className="text-(--brand-accent-text) underline underline-offset-2">Terms</Link>
              {" "}and{" "}
              <Link href="/privacy/" className="text-(--brand-accent-text) underline underline-offset-2">Privacy Policy</Link>.
            </p>

            <Button type="submit" className="w-full">
              Start free trial
            </Button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-sm text-(--text-secondary)">
              Already have an account?{" "}
              <Link href="/login/" className="text-(--brand-accent-text) underline underline-offset-2 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
