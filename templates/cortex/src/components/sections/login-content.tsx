"use client";

import Link from "next/link";
import { AuthFormWrapper, AuthField, AuthSubmit } from "./auth-form-wrapper";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export function LoginContent() {
  return (
    <AuthFormWrapper
      title="Welcome back"
      subtitle="Sign in to your account"
      footer={
        <p className="mt-4 text-center text-sm text-(--text-secondary)">
          Don&apos;t have an account?{" "}
          <Link href="/register/" className="text-(--brand-violet) underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--brand-violet) rounded">
            Create one free
          </Link>
        </p>
      }
    >
      <form className="flex flex-col gap-4" noValidate>
        <AuthField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          index={0}
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          index={1}
          labelAction={
            <Link
              href="/forgot-password/"
              className="text-xs text-(--brand-violet) underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--brand-violet) rounded"
            >
              Forgot password?
            </Link>
          }
        />
        <AuthSubmit label="Sign in" fieldCount={2} />
        {IS_DEMO && (
          <Link
            href="/dashboard/"
            className="mt-3 block text-center text-xs text-(--text-tertiary) underline hover:text-(--brand-violet)"
          >
            Try the demo, no account needed
          </Link>
        )}
      </form>
    </AuthFormWrapper>
  );
}
