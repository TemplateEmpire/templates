"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Check, KeyRound } from "lucide-react";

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
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < score ? colors[score] : "bg-tint/10"}`} />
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
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);

  return (
    <div>
      {/* Single SSO entry — provider-agnostic, matches login page pattern */}
      <div className="mb-6">
        <button
          type="button"
          className="flex w-full min-h-11 items-center justify-center gap-2 rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm font-medium text-(--text-primary) transition-colors hover:border-tint/20"
        >
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          Continue with SSO
        </button>
      </div>

      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-tint/10" /></div>
        <div className="relative flex justify-center"><span className="bg-(--bg-surface) px-3 text-xs text-(--text-tertiary)">or</span></div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); onNext(); }} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="first" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">First name</label>
            <input id="first" type="text" placeholder="Jane" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)" />
          </div>
          <div>
            <label htmlFor="last" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Last name</label>
            <input id="last" type="text" placeholder="Smith" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)" />
          </div>
        </div>
        <div>
          <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Work email</label>
          <div className="relative">
            <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
            <input id="reg-email" type="email" placeholder="you@example.com" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)" />
          </div>
        </div>
        <div>
          <label htmlFor="reg-pass" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Password</label>
          <div className="relative">
            <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
            <input
              id="reg-pass"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8+ characters"
              className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) py-2.5 pr-10 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)"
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
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="peer absolute inset-0 cursor-pointer opacity-0" />
            <span className={`flex h-6 w-6 items-center justify-center rounded border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-(--brand-accent)/50 ${agreed ? "border-(--brand-accent) bg-(--brand-accent)" : "border-tint/20"}`}>
              {agreed && <Check className="h-4 w-4 text-white" />}
            </span>
          </span>
          <span>I agree to the <Link href="/terms/" className="text-(--brand-accent-text) underline-offset-2 hover:underline">Terms of Service</Link> and <Link href="/privacy/" className="text-(--brand-accent-text) underline-offset-2 hover:underline">Privacy Policy</Link></span>
        </label>

        <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover)">
          Continue <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

