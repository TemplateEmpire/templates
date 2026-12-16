"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Zap, Github } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RegisterForm() {
  const [showPw, setShowPw] = useState(false);
  const [plan, setPlan] = useState<"free" | "pro">("free");

  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push("/app/");
  }

  return (
    <div className="min-h-screen bg-[var(--bg-deep)] flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-accent-solid)]">
            <Zap size={16} className="text-white" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-bold text-[var(--text-primary)]">Orbit</span>
        </Link>

        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-7">
          <h1 className="text-xl font-bold text-[var(--text-primary)] mb-1">Create your workspace</h1>
          <p className="text-xs text-[var(--text-tertiary)] mb-6">
            Already have an account?{" "}
            <Link href="/login/" className="text-[var(--brand-accent-text)] underline underline-offset-2">
              Sign in
            </Link>
          </p>

          {/* OAuth */}
          <button
            type="button"
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-overlay)] transition-colors mb-5"
          >
            <Github size={16} />
            Sign up with GitHub
          </button>

          <div className="flex items-center gap-3 mb-5">
            <hr className="flex-1 border-[var(--border-subtle)]" />
            <span className="text-[11px] text-[var(--text-tertiary)]">or</span>
            <hr className="flex-1 border-[var(--border-subtle)]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Workspace name */}
            <div>
              <label htmlFor="workspace" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Workspace name
              </label>
              <input
                id="workspace"
                type="text"
                required
                placeholder="Acme Corp"
                className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/50 focus:border-[var(--brand-accent)] transition-all"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Work email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@company.com"
                className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/50 focus:border-[var(--brand-accent)] transition-all"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  placeholder="Min. 8 characters"
                  className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2.5 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/50 focus:border-[var(--brand-accent)] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {/* Plan picker */}
            <div>
              <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">Plan</p>
              <div className="grid grid-cols-2 gap-2">
                {(["free", "pro"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlan(p)}
                    className={`flex flex-col items-start rounded-lg border p-3 text-left transition-all ${
                      plan === p
                        ? "border-[var(--brand-accent-solid)] bg-[var(--brand-accent-subtle)]"
                        : "border-[var(--border-default)] bg-[var(--bg-elevated)]"
                    }`}
                  >
                    <span className="text-xs font-semibold text-[var(--text-primary)] capitalize">{p}</span>
                    <span className="text-[10px] text-[var(--text-tertiary)]">
                      {p === "free" ? "Up to 5 seats" : "$18/seat/mo"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Invite */}
            <div>
              <label htmlFor="invite" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Invite teammates{" "}
                <span className="text-[var(--text-tertiary)] font-normal">(optional)</span>
              </label>
              <input
                id="invite"
                type="text"
                placeholder="alice@co.com, bob@co.com"
                className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/50 focus:border-[var(--brand-accent)] transition-all"
              />
            </div>

            <Button type="submit" className="w-full">
              Create workspace
            </Button>

            <p className="text-[10px] text-[var(--text-tertiary)] text-center leading-relaxed">
              By signing up you agree to our{" "}
              <span className="text-[var(--brand-accent-text)]">Terms of Service</span> and{" "}
              <span className="text-[var(--brand-accent-text)]">Privacy Policy</span>.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
