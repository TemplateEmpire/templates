/* DEMO_CONTENT */
/*
 * Registration form placeholders and SSO button are visual examples only.
 * Replace SAML/OIDC sign-in, placeholder names, email domains, password
 * rules, and legal copy with your real authentication flow before publishing.
 */
"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Check, KeyRound } from "lucide-react";
import { FormConsent } from "@/components/ui/form-consent";

/** Demo mode shows shortcuts into the dashboard without signing in. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/* RFC 5322-lite: good enough for client-side gate on a typo-class error.
   Real format checks belong in the auth provider on the server side. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type AccountField = "first" | "last" | "email" | "password" | "agreed" | null;
const ACCOUNT_ERROR_ID = "register-account-error";

function PasswordStrengthBar({ id, password }: { id: string; password: string }) {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const colors = ["", "bg-severity-error", "bg-severity-warning", "bg-severity-success", "bg-severity-success"];
  const labels = ["", "Weak", "Fair", "Strong", "Very strong"];

  function getScoreColor(): string {
    if (score >= 3) return "text-severity-success";
    if (score >= 2) return "text-severity-warning";
    return "text-severity-error";
  }
  const scoreColor = getScoreColor();

  if (!password) {
    return (
      <p id={id} className="sr-only">
        Password requirements: use at least 8 characters, one uppercase letter, one number, and one symbol.
      </p>
    );
  }

  return (
    <div id={id} className="mt-2 space-y-1.5" role="status" aria-live="polite">
      <div className="flex gap-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={`strength-bar-${i}`} className={`h-1 flex-1 rounded-full transition-colors ${i < score ? colors[score] : "bg-(--glass-10)"}`} />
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
            <span key={c.label} className={`text-xs ${c.pass ? "text-severity-success" : "text-(--text-tertiary)"}`}>
              {c.pass && <Check className="mr-0.5 inline h-2 w-2" aria-hidden="true" />}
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
  const passwordFeedbackId = "reg-pass-feedback";

  const firstRef = useRef<HTMLInputElement>(null);
  const lastRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const agreedRef = useRef<HTMLInputElement>(null);

  const showFieldError = useCallback((field: Exclude<AccountField, null>, message: string) => {
    setError(message);
    setErrorField(field);
    /* Focus on next frame so the error banner has rendered and the
       screen-reader announcement isn't racy. */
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
      {/* SSO button + "or sign up with email" divider. Demo-only.
          Production builds dead-code-eliminates this entire block. */}
      {IS_DEMO && (
        <>
          <div className="mb-6">
            <button type="button" className="flex w-full min-h-11 items-center justify-center gap-2 rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm font-medium text-(--text-primary) transition-colors hover:border-(--glass-20)">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              Continue with SSO
            </button>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-(--glass-10)" /></div>
            <div className="relative flex justify-center"><span className="bg-(--bg-surface) px-3 text-xs text-(--text-tertiary)">or sign up with email</span></div>
          </div>
        </>
      )}

      {/* WCAG 2.2 SC 4.1.3 Status Messages: role="alert" + aria-live="assertive"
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
              className={`w-full rounded-xl border bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent) ${
                errorField === "first" ? "border-[var(--severity-error)]/50" : "border-(--glass-10)"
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
              className={`w-full rounded-xl border bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent) ${
                errorField === "last" ? "border-[var(--severity-error)]/50" : "border-(--glass-10)"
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
              className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent) ${
                errorField === "email" ? "border-[var(--severity-error)]/50" : "border-(--glass-10)"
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
              aria-invalid={errorField === "password"}
              aria-describedby={errorField === "password" ? `${ACCOUNT_ERROR_ID} ${passwordFeedbackId}` : passwordFeedbackId}
              value={password}
              onChange={(e) => { setPassword(e.target.value); if (errorField === "password") { setError(""); setErrorField(null); } }}
              placeholder="8+ characters"
              className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-10 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent) ${
                errorField === "password" ? "border-[var(--severity-error)]/50" : "border-(--glass-10)"
              }`}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-1/2 right-1 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-lg text-(--text-tertiary) hover:text-(--text-secondary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <PasswordStrengthBar id={passwordFeedbackId} password={password} />
        </div>

        <label className="flex items-start gap-2 text-xs text-(--text-tertiary)">
          <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
            <input
              ref={agreedRef}
              type="checkbox"
              checked={agreed}
              onChange={(e) => { setAgreed(e.target.checked); if (errorField === "agreed") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "agreed"}
              aria-describedby={errorField === "agreed" ? ACCOUNT_ERROR_ID : undefined}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span className={`flex h-4 w-4 items-center justify-center rounded border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-(--brand-accent)/50 ${
              agreed
                ? "border-(--brand-accent) bg-(--brand-accent)"
                : errorField === "agreed"
                ? "border-[var(--severity-error)]/60"
                : "border-(--glass-20)"
            }`}>
              {agreed && <Check className="h-3 w-3 text-brand-accent-foreground" />}
            </span>
          </span>
          <span>I agree to the <Link href="/terms/" prefetch={false} className="text-(--brand-accent-text) underline-offset-2 hover:underline">Terms of Service</Link> and <Link href="/privacy/" prefetch={false} className="text-(--brand-accent-text) underline-offset-2 hover:underline">Privacy Policy</Link></span>
        </label>

        <button type="submit" className="flex w-full min-h-11 items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)">
          Continue <ArrowRight className="h-4 w-4" />
        </button>
        <FormConsent purpose="to create your account" />
      </form>
    </div>
  );
}
