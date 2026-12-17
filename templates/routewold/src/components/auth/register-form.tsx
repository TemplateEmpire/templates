"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function RegisterForm() {
  const router = useRouter();
  const [showPwd, setShowPwd] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      router.push("/app/");
    }, 800);
  }

  const fieldClass = cn(
    "w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] transition-colors",
    "focus:outline-none focus:border-[var(--border-focus)] focus:ring-1 focus:ring-[var(--border-focus)]",
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <label htmlFor="reg-name" className="block text-sm font-medium text-[var(--text-primary)]">
          Full name
        </label>
        <input
          id="reg-name"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Alex Morrison"
          className={fieldClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="reg-email" className="block text-sm font-medium text-[var(--text-primary)]">
          Work email
        </label>
        <input
          id="reg-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="fleet@example.com"
          className={fieldClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="reg-company" className="block text-sm font-medium text-[var(--text-primary)]">
          Company name
        </label>
        <input
          id="reg-company"
          type="text"
          autoComplete="organization"
          required
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Your company name"
          className={fieldClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="reg-password" className="block text-sm font-medium text-[var(--text-primary)]">
          Password
        </label>
        <div className="relative">
          <input
            id="reg-password"
            type={showPwd ? "text" : "password"}
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 8 characters"
            className={cn(fieldClass, "pr-11")}
          />
          <button
            type="button"
            onClick={() => setShowPwd((p) => !p)}
            className="absolute right-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
            aria-label={showPwd ? "Hide password" : "Show password"}
          >
            {showPwd ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <Button type="submit" className="w-full mt-2" disabled={loading}>
        {loading ? "Creating account…" : "Create account"}
        {!loading && <ArrowRight className="size-4" aria-hidden="true" />}
      </Button>

      <p className="text-xs text-center text-[var(--text-tertiary)]">
        By registering you agree to our{" "}
        <Link href="/about/" className="text-[var(--accent-text)] underline underline-offset-2">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/about/" className="text-[var(--accent-text)] underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>

      <p className="text-center text-sm text-[var(--text-tertiary)]">
        Already have an account?{" "}
        <Link href="/login/" className="text-[var(--accent-text)] underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </form>
  );
}
