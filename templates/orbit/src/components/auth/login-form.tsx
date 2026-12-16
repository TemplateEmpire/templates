"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Zap, Github } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const [showPw, setShowPw] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // CUSTOMISE: sign the user in here, then send them to the app.
    router.push("/app/");
  }

  return (
    <div className="min-h-screen bg-[var(--bg-deep)] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-accent-solid)]">
            <Zap size={16} className="text-white" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-bold text-[var(--text-primary)]">Orbit</span>
        </Link>

        {/* Card */}
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-7">
          <h1 className="text-xl font-bold text-[var(--text-primary)] mb-1">Sign in</h1>
          <p className="text-xs text-[var(--text-tertiary)] mb-6">
            Don&apos;t have an account?{" "}
            <Link href="/register/" className="text-[var(--brand-accent-text)] underline underline-offset-2">
              Sign up free
            </Link>
          </p>

          {/* OAuth */}
          <button
            type="button"
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-overlay)] transition-colors mb-5"
          >
            <Github size={16} />
            Continue with GitHub
          </button>

          <div className="flex items-center gap-3 mb-5">
            <hr className="flex-1 border-[var(--border-subtle)]" />
            <span className="text-[11px] text-[var(--text-tertiary)]">or</span>
            <hr className="flex-1 border-[var(--border-subtle)]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/50 focus:border-[var(--brand-accent)] transition-all"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Password
                </label>
                <Link href="/forgot-password/" className="text-[10px] text-[var(--brand-accent-text)] underline underline-offset-2">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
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

            <Button type="submit" className="w-full">
              Sign in
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
