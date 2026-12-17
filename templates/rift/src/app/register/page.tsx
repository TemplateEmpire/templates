/* DEMO_CONTENT
 * Register page — 2-step wizard Account details →
 * Role selector (Player / Team Manager / Tournament Organiser).
 * Wire up to your real auth provider
 * before publishing.
 */
"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Trophy, Globe, Shield } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RegisterAccountStep } from "@/components/dashboard/RegisterAccountStep";
import { RegisterRoleStep } from "@/components/dashboard/RegisterRoleStep";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRAND } from "@/lib/tokens";

function hexToRgbTuple(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ];
}
const BRAND_ACCENT_RGB = hexToRgbTuple(BRAND.primary.accent);

const STEPS = ["Account", "Role"] as const;

const PLAN_FEATURES = [
  { icon: Trophy, text: "Free Community tier" },
  { icon: Globe,  text: "Discord login + roster sync" },
  { icon: Shield, text: "Anti-cheat + dispute audit" },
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
      {/* Indigo neon glow — same backdrop pattern as /login */}
      <div className="hidden dark:block pointer-events-none absolute inset-0">
        <AmbientGlow color={BRAND_ACCENT_RGB} centre={[0.5, 0.35]} radius={0.55} intensity={0.45} />
      </div>
      <div className="hidden dark:block pointer-events-none absolute top-1/4 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-(--brand-accent) opacity-[0.18] blur-[140px]" />
      <div className="dark:hidden pointer-events-none absolute top-1/4 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block font-display text-2xl font-bold text-(--text-primary)">
            {SITE_CONFIG.name}<span className="text-(--brand-accent)">.</span>
          </Link>
          <p className="mt-2 text-sm text-(--text-tertiary)">Create your account</p>
        </div>

        {/* Step indicator — 2 steps for Rift (Account → Role) */}
        <div className="mb-6 flex items-center justify-center gap-2">
          {STEPS.map((label, i) => {
            const stepClass = i < step
              ? "bg-(--brand-accent) text-(--bg-deep)"
              : i === step
              ? "border border-(--brand-accent) text-(--brand-accent)"
              : "border border-white/10 text-(--text-tertiary)";
            return (
              <div key={label} className="flex items-center gap-2">
                <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors ${stepClass}`}>
                  {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </div>
                <span className={`font-display text-[11px] font-semibold uppercase tracking-[0.18em] ${i === step ? "text-(--text-primary)" : "text-(--text-tertiary)"}`}>{label}</span>
                {i < STEPS.length - 1 && (
                  <div className={`mx-1 h-px w-6 transition-colors ${i < step ? "bg-(--brand-accent)" : "bg-white/10"}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-(--brand-accent)/15 bg-(--bg-surface) p-8 shadow-[0_0_50px_var(--brand-glow)]">
          {step === 0 && <RegisterAccountStep onNext={() => setStep(1)} />}
          {step === 1 && <RegisterRoleStep loading={loading} onLaunch={handleLaunch} onBack={() => setStep(0)} />}
        </div>

        {/* Plan strip */}
        <div className="mt-6 flex items-center justify-center gap-4">
          {PLAN_FEATURES.map((f) => (
            <span key={f.text} className="flex items-center gap-1 text-xs text-(--text-tertiary)">
              <f.icon className="h-3 w-3 text-(--brand-accent)" aria-hidden="true" />
              {f.text}
            </span>
          ))}
        </div>

        <p className="mt-4 text-center text-sm text-(--text-tertiary)">
          Already have an account?{" "}
          <Link href="/login/" className="text-(--brand-accent) underline underline-offset-4 hover:text-(--brand-accent-hover)">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
