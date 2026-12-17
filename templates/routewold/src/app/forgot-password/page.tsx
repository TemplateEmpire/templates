import type { Metadata } from "next";
import Link from "next/link";
import { Truck } from "lucide-react";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Reset password",
  description: `Reset your ${SITE.name} account password.`,
};

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-[var(--bg-deep)] px-4 py-12">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <span className="flex items-center justify-center size-9 rounded-xl bg-[var(--accent)] shadow-[0_0_20px_var(--accent-glow)]">
            <Truck className="size-5 text-[var(--accent-foreground)]" aria-hidden="true" />
          </span>
          <span className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-xl)" }}>
            {SITE.name}
          </span>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8">
          <h1
            className="font-bold text-[var(--text-primary)] mb-1.5"
            style={{ fontSize: "var(--fs-2xl)" }}
          >
            Reset your password
          </h1>
          <ForgotPasswordForm />
        </div>

        <p className="text-center mt-6 text-xs text-[var(--text-tertiary)]">
          <Link href="/" className="hover:text-[var(--text-secondary)] transition-colors">
            ← Back to {SITE.name}
          </Link>
        </p>
      </div>
    </div>
  );
}
