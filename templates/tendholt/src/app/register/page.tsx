/* DEMO_CONTENT
 * This page contains sample auth UI for demonstration purposes.
 * Wire up to your real auth provider before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Calendar, Shield, Star } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RegisterAccountStep } from "@/components/dashboard/RegisterAccountStep";
import { RegisterBusinessStep } from "@/components/dashboard/RegisterBusinessStep";
import { SITE_CONFIG } from "@/lib/site-config";

const STEPS = ["Account", "Business"] as const;

const PLAN_FEATURES = [
  { icon: Calendar, text: "14-day free trial" },
  { icon: Star, text: "All features included" },
  { icon: Shield, text: "No credit card needed" },
];

export default function RegisterPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLaunch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setTimeout(() => router.push("/dashboard/"), 1500);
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
          <Link href="/" className="inline-block font-display text-2xl font-bold text-(--text-primary)">
            {SITE_CONFIG.name}<span className="text-(--brand-accent-text)">.</span>
          </Link>
          <h1 className="mt-2 text-sm text-(--text-tertiary)">Create your account</h1>
        </div>

        {/* Step Indicator */}
        <div className="mb-6 flex items-center justify-center gap-2">
          {STEPS.map((label, i) => {
            const stepClass = i < step
              ? "bg-(--brand-accent) text-(--on-accent)"
              : i === step
              ? "border border-(--brand-accent) text-(--brand-accent-text)"
              : "border border-tint/10 text-(--text-tertiary)";
            return (
            <div key={label} className="flex items-center gap-2">
              <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors ${stepClass}`}>
                {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span className={`text-xs ${i === step ? "text-(--text-primary)" : "text-(--text-tertiary)"}`}>{label}</span>
              {i < STEPS.length - 1 && (
                <div className={`mx-1 h-px w-6 transition-colors ${i < step ? "bg-(--brand-accent)" : "bg-tint/10"}`} />
              )}
            </div>
            );
          })}
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-tint/5 bg-(--bg-surface) p-8">
          {step === 0 && <RegisterAccountStep onNext={() => setStep(1)} />}
          {step === 1 && <RegisterBusinessStep loading={loading} onLaunch={handleLaunch} onBack={() => setStep(0)} />}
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
          <Link href="/login/" className="underline underline-offset-4 text-(--brand-accent-text) hover:text-(--brand-accent-hover)">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
