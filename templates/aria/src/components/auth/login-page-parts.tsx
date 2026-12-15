/* DEMO_CONTENT */
/*
 * Login helper components. The "Continue with SSO" button is a placeholder
 * for SAML/OIDC enterprise sign-in. When you wire real OAuth providers
 * (Google, GitHub, Microsoft, etc.), follow each provider's brand
 * guidelines for button label, logo, and placement.
 */
"use client";

import { Fragment } from "react";
import Link from "next/link";
import { Check, KeyRound, Shield } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

export function LoginHeader() {
  return (
    <div className="mb-8 text-center">
      <Link href="/" prefetch={false} className="inline-block font-display text-2xl font-bold text-(--text-primary)">
        {SITE_CONFIG.name}<span className="text-(--brand-accent-text)">.</span>
      </Link>
      <h1 className="mt-2 text-sm font-normal text-(--text-tertiary)">Sign in to your account</h1>
    </div>
  );
}

export function OAuthButtons() {
  return (
    <div className="mb-6">
      <button
        type="button"
        className="flex w-full min-h-11 items-center justify-center gap-2 rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm font-medium text-(--text-primary) transition-colors hover:border-(--glass-20)"
      >
        <KeyRound className="h-4 w-4" aria-hidden="true" />
        Continue with SSO
      </button>
    </div>
  );
}

export function AuthDivider({ label }: { label: string }) {
  return (
    <div className="relative mb-6">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-(--glass-10)" />
      </div>
      <div className="relative flex justify-center">
        <span className="bg-(--bg-surface) px-3 text-xs text-(--text-tertiary)">{label}</span>
      </div>
    </div>
  );
}

export function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ characters", pass: password.length >= 8 },
    { label: "Uppercase", pass: /[A-Z]/.test(password) },
    { label: "Number", pass: /\d/.test(password) },
    { label: "Symbol", pass: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.pass).length;
  const colors = ["bg-[var(--severity-error)]", "bg-[var(--severity-warning)]", "bg-[var(--severity-warning)]", "bg-[var(--severity-success)]", "bg-[var(--severity-success)]"];

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={`strength-bar-${i}`} className={`h-1 flex-1 rounded-full transition-colors ${i < score ? colors[score] : "bg-(--glass-10)"}`} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {checks.map((c) => (
          <span key={c.label} className={`flex items-center gap-1 text-xs ${c.pass ? "text-[var(--severity-success)]" : "text-(--text-tertiary)"}`}>
            {c.pass ? <Check className="h-2.5 w-2.5" /> : <span className="inline-block h-2.5 w-2.5 rounded-full border border-(--glass-20)" />}
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function LoginTrustSignals() {
  return (
    <div className="mt-4 flex items-center justify-center gap-4 text-xs text-(--text-tertiary)">
      {SITE_CONFIG.trustBadges.login.map((badge, i) => (
        <Fragment key={badge}>
          {i > 0 && <span aria-hidden="true">·</span>}
          <span className="flex items-center gap-1">
            {i === 0 && <Shield className="h-3 w-3" aria-hidden="true" />}
            {badge}
          </span>
        </Fragment>
      ))}
    </div>
  );
}
