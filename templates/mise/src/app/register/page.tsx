/* DEMO_CONTENT
 * Register/sign-up flow — placeholder SSO, fictitious benefit copy.
 * Replace SAML/OIDC, swap demo claims (trial length, encryption claims) for
 * real values, and verify trademark usage before shipping.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 *
 * Two-step wizard:
 *   1. Account — email + password
 *   2. Venue — name, type selector (Restaurant / Bar / Café / Ghost kitchen),
 *      seating capacity
 */
"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Shield, ChefHat, Clock } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RegisterAccountStep } from "@/components/dashboard/RegisterAccountStep";
import { RegisterVenueStep } from "@/components/dashboard/RegisterVenueStep";
import { SITE_CONFIG } from "@/lib/site-config";

const STEPS = ["Account", "Venue"] as const;

const PLAN_FEATURES = [
  { icon: ChefHat, text: "14-day free trial: no card needed" }, // [CUSTOMISE: update trial length and credit-card policy]
  { icon: Clock, text: "Full platform access from day one" },
  { icon: Shield, text: "256-bit AES encryption" },
];

export default function RegisterPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const didMountRef = useRef(false);
  const router = useRouter();
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentStepLabel = STEPS[step] ?? STEPS[0];

  useEffect(() => () => { if (navTimerRef.current !== null) clearTimeout(navTimerRef.current); }, []);

  /* Focus the step heading when the step changes, so screen readers announce
   * the new step. Skip the initial mount to preserve the page's natural focus
   * (the first form field). */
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
      navTimerRef.current = setTimeout(() => router.push("/dashboard/"), 1500);
    },
    [router],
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
          <Link href="/" className="inline-flex items-center gap-2 font-display text-2xl font-bold text-(--text-primary)">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ background: "var(--brand-accent)" }}
              aria-hidden="true"
            >
              <ChefHat className="h-4 w-4 text-(--color-primary-foreground)" strokeWidth={2.5} />
            </span>
            {SITE_CONFIG.name}<span className="text-(--brand-accent)">.</span>
          </Link>
          <h1 className="mt-2 text-sm font-normal text-(--text-tertiary)">Create your venue account</h1>
        </div>

        {/* SR-only step announcer */}
        <p className="sr-only" role="status" aria-live="polite">
          Registration step {step + 1} of {STEPS.length}: {currentStepLabel}
        </p>

        {/* Step Indicator */}
        <ol className="mb-6 flex items-center justify-center gap-2" aria-label="Registration steps">
          {STEPS.map((label, i) => {
            const stepClass = i < step
              ? "bg-(--brand-accent) text-(--color-primary-foreground)"
              : i === step
              ? "border border-(--brand-accent) text-(--brand-accent-text)"
              : "border border-white/10 text-(--text-tertiary)";
            return (
              <li key={label} className="flex items-center gap-2" aria-current={i === step ? "step" : undefined}>
                <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors ${stepClass}`} aria-hidden="true">
                  {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </div>
                <span className={`text-xs ${i === step ? "text-(--text-primary)" : "text-(--text-tertiary)"}`}>{label}</span>
                {i < STEPS.length - 1 && (
                  <div className={`mx-1 h-px w-6 transition-colors ${i < step ? "bg-(--brand-accent)" : "bg-white/10"}`} aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>

        {/* Card */}
        <div className="rounded-2xl border border-white/5 bg-(--bg-surface) p-8">
          <h2 ref={stepHeadingRef} tabIndex={-1} className="sr-only">
            {currentStepLabel} step
          </h2>
          {step === 0 && <RegisterAccountStep onNext={() => setStep(1)} />}
          {step === 1 && (
            <RegisterVenueStep
              loading={loading}
              onLaunch={handleLaunch}
              onBack={() => setStep(0)}
            />
          )}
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
          <Link href="/login/" className="text-(--brand-accent-text) underline underline-offset-4 hover:text-(--brand-accent)">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
