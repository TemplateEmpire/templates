/* DEMO_CONTENT
 * Registration step 1 of 3 - account details.
 * The SSO row is intentionally generic: no real provider names or
 * provider brand colours are shipped in the base template. The whole
 * row is gated behind IS_DEMO and dead-code-eliminated from production builds.
 * The developer wires their own auth provider into the form's submit
 * handler.
 */
"use client";

import { useCallback, useRef, useState } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Check } from "lucide-react";

/** Demo mode shows shortcuts into the dashboard without signing in. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/* RFC 5322-lite — good enough for client-side gate on a typo-class error.
   Real format checks belong in the auth provider on the server side. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type AccountField = "first" | "last" | "email" | "password" | "agreed" | null;
const ACCOUNT_ERROR_ID = "register-account-error";

function PasswordStrengthBar({ password }: { password: string }) {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const colors = ["", "bg-[var(--severity-error)]", "bg-[var(--severity-warning)]", "bg-[var(--severity-success)]", "bg-[var(--severity-success)]"];
  const labels = ["", "Weak", "Fair", "Strong", "Very strong"];

  function getScoreColor(): string {
    if (score >= 3) return "text-[var(--severity-success)]";
    if (score >= 2) return "text-[var(--severity-warning)]";
    return "text-[var(--severity-error)]";
  }
  const scoreColor = getScoreColor();

  if (!password) return null;

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < score ? colors[score] : "bg-white/10"}`} />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className={`text-xs ${scoreColor}`}>{labels[score]}</span>
        <div className="flex gap-2">
          {[
            { label: "8+", pass: checks[0] },
            { label: "A-Z", pass: checks[1] },
            { label: "0-9", pass: checks[2] },
            { label: "#$!", pass: checks[3] },
          ].map((c) => (
            <span key={c.label} className={`text-xs ${c.pass ? "text-[var(--severity-success)]" : "text-(--text-tertiary)"}`}>
              {c.pass && <Check className="mr-0.5 inline h-2 w-2" />}
              {c.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

interface RegisterAccountStepProps {
  onNext: () => void;
}

export function RegisterAccountStep({ onNext }: RegisterAccountStepProps) {
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<AccountField>(null);

  const firstRef = useRef<HTMLInputElement>(null);
  const lastRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const agreedRef = useRef<HTMLInputElement>(null);

  const showFieldError = useCallback((field: Exclude<AccountField, null>, message: string) => {
    setError(message);
    setErrorField(field);
    /* Focus the offending control on the next frame so the layout flush
       has happened — otherwise the focus shifts before the error banner
       has a chance to render and the screen-reader announcement is racy. */
    window.requestAnimationFrame(() => {
      const ref = {
        first: firstRef, last: lastRef, email: emailRef,
        password: passwordRef, agreed: agreedRef,
      }[field];
      ref?.current?.focus();
    });
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      setErrorField(null);
      if (!first.trim()) { showFieldError("first", "First name is required."); return; }
      if (!last.trim()) { showFieldError("last", "Last name is required."); return; }
      if (!email.trim()) { showFieldError("email", "Email is required."); return; }
      if (!EMAIL_RE.test(email.trim())) { showFieldError("email", "Enter a valid email address."); return; }
      if (password.length < 8) { showFieldError("password", "Password must be at least 8 characters."); return; }
      if (!agreed) { showFieldError("agreed", "Please agree to the Terms and Privacy Policy."); return; }
      onNext();
    },
    [first, last, email, password, agreed, onNext, showFieldError],
  );

  return (
    <div>
      {/* SSO row + "or" divider — demo-only.
          Production builds dead-code-eliminates this entire block. */}
      {IS_DEMO && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3">
            <button type="button" className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm font-medium text-(--text-primary) transition-colors hover:border-white/20">
              <Mail aria-hidden="true" className="h-4 w-4" />
              SSO
            </button>
            <button type="button" className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm font-medium text-(--text-primary) transition-colors hover:border-white/20">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
              Code host
            </button>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div>
            <div className="relative flex justify-center"><span className="bg-(--bg-surface) px-3 text-xs text-(--text-tertiary)">or</span></div>
          </div>
        </>
      )}

      {/* WCAG 2.2 SC 4.1.3 Status Messages — role="alert" + aria-live="assertive"
          announces validation failures to assistive tech the moment they appear. */}
      {error && (
        <div id={ACCOUNT_ERROR_ID} role="alert" aria-live="assertive" className="mb-4 rounded-xl border border-[var(--severity-error)]/20 bg-[var(--severity-error)]/5 px-4 py-2.5 text-sm text-[var(--severity-error)]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="first" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">First name</label>
            <input
              ref={firstRef}
              id="first"
              type="text"
              autoComplete="given-name"
              value={first}
              onChange={(e) => { setFirst(e.target.value); if (errorField === "first") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "first"}
              aria-describedby={errorField === "first" ? ACCOUNT_ERROR_ID : undefined}
              placeholder="Jane"
              className={`w-full rounded-xl border bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                errorField === "first" ? "border-[var(--severity-error)]/50" : "border-white/10"
              }`}
            />
          </div>
          <div>
            <label htmlFor="last" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Last name</label>
            <input
              ref={lastRef}
              id="last"
              type="text"
              autoComplete="family-name"
              value={last}
              onChange={(e) => { setLast(e.target.value); if (errorField === "last") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "last"}
              aria-describedby={errorField === "last" ? ACCOUNT_ERROR_ID : undefined}
              placeholder="Smith"
              className={`w-full rounded-xl border bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                errorField === "last" ? "border-[var(--severity-error)]/50" : "border-white/10"
              }`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Work email</label>
          <div className="relative">
            <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
            <input
              ref={emailRef}
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); if (errorField === "email") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "email"}
              aria-describedby={errorField === "email" ? ACCOUNT_ERROR_ID : undefined}
              placeholder="you@company.com"
              className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                errorField === "email" ? "border-[var(--severity-error)]/50" : "border-white/10"
              }`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="reg-pass" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Password</label>
          <div className="relative">
            <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
            <input
              ref={passwordRef}
              id="reg-pass"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); if (errorField === "password") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "password"}
              aria-describedby={errorField === "password" ? ACCOUNT_ERROR_ID : undefined}
              placeholder="8+ characters"
              className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-10 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                errorField === "password" ? "border-[var(--severity-error)]/50" : "border-white/10"
              }`}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-1/2 right-2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-(--text-tertiary) hover:text-(--text-secondary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <PasswordStrengthBar password={password} />
        </div>

        {/* WCAG 2.2 SC 2.5.8 Target Size — checkbox + visible swatch are
            the named target; both must clear 24×24 px. */}
        <label className="flex items-center gap-2 text-xs text-(--text-tertiary)">
          <span className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center">
            <input
              ref={agreedRef}
              type="checkbox"
              checked={agreed}
              onChange={(e) => { setAgreed(e.target.checked); if (errorField === "agreed") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "agreed"}
              aria-describedby={errorField === "agreed" ? ACCOUNT_ERROR_ID : undefined}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span className={`flex h-6 w-6 items-center justify-center rounded border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-(--brand-accent)/50 ${
              agreed
                ? "border-(--brand-accent) bg-(--brand-accent)"
                : errorField === "agreed"
                ? "border-[var(--severity-error)]/60"
                : "border-white/20"
            }`}>
              {agreed && <Check className="h-4 w-4 text-brand-accent-foreground" />}
            </span>
          </span>
          <span>I agree to the <span className="text-(--brand-accent-text)">Terms of Service</span> and <span className="text-(--brand-accent-text)">Privacy Policy</span></span>
        </label>

        <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)">
          Continue <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
