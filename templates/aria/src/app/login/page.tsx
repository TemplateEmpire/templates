/* DEMO_CONTENT */
/*
 * Login page uses demo trust badges, simulated submit behaviour, and Provider
 * A/B OAuth buttons as visual placeholders. Replace with your real auth
 * providers and integration copy before publishing.
 */
"use client";
import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Eye, EyeOff, Loader2, Lock, Mail, Zap } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { useManagedTimeout } from "@/hooks";
import {
  AuthDivider,
  LoginHeader,
  LoginTrustSignals,
  OAuthButtons,
  PasswordStrength,
} from "@/components/auth/login-page-parts";

/** Demo mode shows shortcuts into the dashboard without signing in. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

type LoginErrorField = "email" | "password" | null;

const LOGIN_ERROR_ID = "login-error";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<LoginErrorField>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const scheduleNavigate = useManagedTimeout();

  const showFieldError = useCallback((field: Exclude<LoginErrorField, null>, message: string) => {
    setError(message);
    setErrorField(field);
    window.requestAnimationFrame(() => {
      if (field === "email") emailRef.current?.focus();
      else passwordRef.current?.focus();
    });
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      setErrorField(null);
      if (!email.trim()) {
        showFieldError("email", "Email is required.");
        return;
      } if (!password.trim()) {
        showFieldError("password", "Password is required.");
        return;
      }
      setLoading(true);
      scheduleNavigate(() => {
        router.push("/dashboard/");
      }, 1200);
    }, [email, password, router, scheduleNavigate, showFieldError],
  );

  return (
    <main id="main-content" className="noise-grain relative flex min-h-screen items-center justify-center overflow-hidden bg-(--bg-deep) px-6 py-12">
      <div className="hidden dark:block pointer-events-none absolute inset-0">
        <AmbientGlow centre={[0.5, 0.35]} radius={0.55} intensity={0.12} />
      </div>
      <div className="dark:hidden pointer-events-none absolute top-1/4 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />

      <div className="relative w-full max-w-md">
        <LoginHeader />
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) p-8">
          {/* SSO row + "or continue with email" divider. Demo-only.
              Production builds dead-code-eliminates this entire block. */}
          {IS_DEMO && (
            <>
              <OAuthButtons />
              <AuthDivider label="or continue with email" />
            </>
          )}

          {error && (
            <div id={LOGIN_ERROR_ID} role="alert" aria-live="assertive" className="mb-4 rounded-xl border border-[var(--severity-error)]/20 bg-[var(--severity-error)]/5 px-4 py-2.5 text-sm text-[var(--severity-error)]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
                <input
                  ref={emailRef}
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={errorField === "email"}
                  aria-describedby={errorField === "email" ? LOGIN_ERROR_ID : undefined}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                    setErrorField(null);
                  }}
                  placeholder="you@company.com"
                  className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent) ${
                    error && !email.trim() ? "border-[var(--severity-error)]/50" : "border-(--glass-10)"
                  }`}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium text-(--text-secondary)">
                  Password
                </label>
                <Link href="/forgot-password/" prefetch={false} className="inline-flex min-h-11 items-center text-xs text-(--brand-accent-text) hover:text-(--brand-accent-text)">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
                <input
                  ref={passwordRef}
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  aria-invalid={errorField === "password"}
                  aria-describedby={errorField === "password" ? LOGIN_ERROR_ID : undefined}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                    setErrorField(null);
                  }}
                  placeholder="********"
                  className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-10 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent) ${
                    error && !password.trim() ? "border-[var(--severity-error)]/50" : "border-(--glass-10)"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-(--text-tertiary) hover:text-(--text-secondary)"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <PasswordStrength password={password} />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-(--text-secondary)">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={remember}
                  aria-label="Remember me"
                  onClick={() => setRemember(!remember)}
                  className="relative flex h-11 w-11 shrink-0 items-center justify-center"
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                      remember ? "border-(--brand-accent) bg-(--brand-accent)" : "border-(--glass-20) bg-transparent"
                    }`}
                  >
                    {remember && <Check className="h-3 w-3 text-brand-accent-foreground" />}
                  </span>
                </button>
                Remember me
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* "Explore workspace" shortcut + trust-signal strip. Demo-only.
              Production builds dead-code-eliminates both blocks. */}
          {IS_DEMO && (
            <>
              <div className="my-5">
                <AuthDivider label="or" />
              </div>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  scheduleNavigate(() => router.push("/dashboard/"), 800);
                }}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-(--brand-accent)/30 bg-(--brand-accent)/10 py-2.5 text-sm font-medium text-(--brand-accent-text) transition-colors hover:bg-(--brand-accent)/20 disabled:opacity-60"
              >
                <Zap className="h-4 w-4" />
                Explore workspace - No account needed
              </button>

              <LoginTrustSignals />
            </>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-(--text-tertiary)">
          Don&apos;t have an account?{" "}
          <Link href="/register/" prefetch={false} className="text-(--brand-accent-text) underline underline-offset-4 hover:text-(--brand-accent-text)">
            Create one
          </Link>
        </p>
      </div>
    </main>
  );
}
