/* DEMO_CONTENT */
/*
 * Register/sign-up flow - placeholder SSO, fake plan tiers, demo benefit copy,
 * fake metrics. Replace SAML/OIDC, swap fake claims (token caps, SLA
 * percentages) for real values, and verify trademark-usage rules before
 * shipping. See DEMO_CONTENT.md.
 */

"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Shield, Globe, Zap } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RegisterAccountStep } from "@/components/dashboard/RegisterAccountStep";
import { RegisterWorkspaceStep } from "@/components/dashboard/RegisterWorkspaceStep";
import { RegisterInviteStep } from "@/components/dashboard/RegisterInviteStep";
import { SITE_CONFIG } from "@/lib/site-config";
import { useManagedTimeout } from "@/hooks";

const STEPS = ["Account", "Workspace", "Invite"] as const;

const PLAN_FEATURES = [
  { icon: Zap, text: "100,000 tokens/mo free" },
  { icon: Globe, text: `${SITE_CONFIG.name} model tiers` },
  { icon: Shield, text: "Enterprise-grade security" },
];

export default function RegisterPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const didMountRef = useRef(false);
  const router = useRouter();
  const scheduleNavigate = useManagedTimeout();
  const currentStepLabel = STEPS[step] ?? STEPS[0];

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    stepHeadingRef.current?.focus();
  }, [step]);

  const handleLaunch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      scheduleNavigate(() => router.push("/dashboard/"), 1500);
    },
    [router, scheduleNavigate],
  );

  return (
    <main id="main-content" className="noise-grain relative flex min-h-screen items-center justify-center overflow-hidden bg-(--bg-deep) px-6 py-12">
      <div className="hidden dark:block pointer-events-none absolute inset-0">
        <AmbientGlow centre={[0.5, 0.35]} radius={0.55} intensity={0.12} />
      </div>
      <div className="dark:hidden pointer-events-none absolute top-1/4 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" prefetch={false} className="inline-block font-display text-2xl font-bold text-(--text-primary)">
            {SITE_CONFIG.name}<span className="text-(--brand-accent-text)">.</span>
          </Link>
          <h1 className="mt-2 text-sm font-normal text-(--text-tertiary)">Create your account</h1>
        </div>

        {/* Step Indicator */}
        <p className="sr-only" role="status" aria-live="polite">
          Registration step {step + 1} of {STEPS.length}: {currentStepLabel}
        </p>

        <ol className="mb-6 flex items-center justify-center gap-2" aria-label="Registration steps">
          {STEPS.map((label, i) => {
            const stepClass = i < step
              ? "bg-(--brand-accent) text-brand-accent-foreground"
              : i === step
              ? "border border-(--brand-accent) text-(--brand-accent-text)"
              : "border border-(--glass-10) text-(--text-tertiary)";
            return (
              <li key={label} className="flex items-center gap-2" aria-current={i === step ? "step" : undefined}>
                <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors ${stepClass}`} aria-hidden="true">
                  {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </div>
                <span className={`text-xs ${i === step ? "text-(--text-primary)" : "text-(--text-tertiary)"}`}>{label}</span>
                {i < STEPS.length - 1 && (
                  <div className={`mx-1 h-px w-6 transition-colors ${i < step ? "bg-(--brand-accent)" : "bg-(--glass-10)"}`} aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>

        {/* Card */}
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) p-8">
          <h2 ref={stepHeadingRef} tabIndex={-1} className="sr-only">
            {currentStepLabel} step
          </h2>
          {step === 0 && <RegisterAccountStep onNext={() => setStep(1)} />}
          {step === 1 && <RegisterWorkspaceStep onNext={() => setStep(2)} onBack={() => setStep(0)} />}
          {step === 2 && <RegisterInviteStep loading={loading} onLaunch={handleLaunch} onBack={() => setStep(1)} />}
        </div>

        {/* What you get */}
        <div className="mt-6 flex items-center justify-center gap-4">
          {PLAN_FEATURES.map((f) => (
            <span key={f.text} className="flex items-center gap-1 text-xs text-(--text-tertiary)">
              <f.icon className="h-3 w-3 text-(--brand-accent-text)" />
              {f.text}
            </span>
          ))}
        </div>

        {/* Footer */}
        <p className="mt-4 text-center text-sm text-(--text-tertiary)">
          Already have an account?{" "}
          <Link href="/login/" prefetch={false} className="text-(--brand-accent-text) underline underline-offset-4 hover:text-(--brand-accent-text)">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
