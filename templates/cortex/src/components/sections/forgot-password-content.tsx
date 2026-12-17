"use client";

import Link from "next/link";
import { AuthFormWrapper, AuthField, AuthSubmit } from "./auth-form-wrapper";

export function ForgotPasswordContent() {
  return (
    <AuthFormWrapper
      title="Reset your password"
      subtitle="Enter your email and we'll send a reset link."
      footer={
        <p className="mt-4 text-center text-sm text-(--text-secondary)">
          Remembered it?{" "}
          <Link href="/login/" className="text-(--brand-violet) underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--brand-violet) rounded">
            Back to sign in
          </Link>
        </p>
      }
    >
      <form className="flex flex-col gap-4" noValidate>
        <AuthField
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          index={0}
        />
        <AuthSubmit label="Send reset link" fieldCount={1} />
      </form>
    </AuthFormWrapper>
  );
}
