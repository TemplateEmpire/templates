import type { Metadata } from "next";
import Link from "next/link";
import { Truck } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sign in",
  description: `Sign in to your ${SITE.name} fleet management account.`,
};

export default function LoginPage() {
  return (
    <div className="relative min-h-dvh flex flex-col items-center justify-center bg-[var(--bg-deep)] px-4 py-12">
      <AmbientGlow color={[0.22, 0.44, 0.88]} centre={[0.5, 0.4]} radius={0.5} intensity={0.12} />
      <div className="relative z-10 w-full max-w-sm">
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
            Welcome back
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mb-7">
            Sign in to your fleet command centre.
          </p>
          <LoginForm />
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
