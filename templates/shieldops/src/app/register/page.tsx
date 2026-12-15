"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Building2, Users, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import dynamic from "next/dynamic";
import { SITE_CONFIG, IS_DEMO } from "@/config/site";
import { FormConsent } from "@/components/ui/form-consent";

const AmbientGlow = dynamic(
  () => import("@/components/ui/ambient-glow").then((m) => ({ default: m.AmbientGlow })),
  { ssr: false },
);

const INDUSTRIES = ["Financial Services", "Healthcare", "Government", "Technology", "Retail", "Energy", "Other"];
const TEAM_SIZES = ["1–10", "11–50", "51–200", "201–1,000", "1,000+"];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  return (
    <main id="main-content" className="min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="grid-bg absolute inset-0 opacity-40" />
        <div className="hidden dark:block absolute inset-0 h-full w-full">
          <AmbientGlow centre={[0.5, 0.15]} radius={[0.5, 0.35]} intensity={0.15} />
        </div>
        <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-[var(--brand-glow-whisper)] blur-[100px]" />
      </div>

      {/* Entry animation: CSS-first .animate-fade-up (see globals.css). */}
      <div className="animate-fade-up relative w-full max-w-lg">
        <Link href="/" className="flex items-center gap-2 mb-8 justify-center">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-primary/30 bg-primary/10">
            <Shield className="h-4 w-4 text-primary" />
          </div>
          <span className="text-lg font-semibold">Shield<span className="text-primary">Ops</span></span>
        </Link>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                  s < step  ? "bg-safe text-background" :
                  s === step ? "bg-[var(--brand-accent)] text-[var(--brand-accent-foreground)]" :
                  "border border-border text-muted-foreground"
                }`}>
                  {s < step ? <CheckCircle2 className="h-4 w-4" /> : s}
                </div>
                <span className={`text-xs ${s === step ? "text-foreground" : "text-muted-foreground"}`}>
                  {s === 1 ? "Account" : s === 2 ? "Company" : "Security"}
                </span>
                {s < 3 && <div className="hidden sm:block w-12 h-px bg-foreground/10 mx-2" />}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-7">
          {step === 1 && (
            <div>
              <h1 className="text-xl font-bold mb-1">Create your account</h1>
              <p className="text-sm text-muted-foreground mb-4">14-day free trial · No credit card required</p>
              {IS_DEMO && (
                <div className="rounded-lg border border-info/20 bg-info/5 px-3 py-2 mb-4">
                  <p className="text-[11px] text-info">Demo mode: any details will start the sign-up flow. No real account is created.</p>
                </div>
              )}
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-first" className="block text-xs font-medium mb-1.5">First name</label>
                    <input id="reg-first" name="firstName" type="text" required autoComplete="given-name" placeholder="Jane" className="w-full rounded-lg border border-border bg-muted px-3.5 py-2.5 text-sm transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]" />
                  </div>
                  <div>
                    <label htmlFor="reg-last" className="block text-xs font-medium mb-1.5">Last name</label>
                    <input id="reg-last" name="lastName" type="text" required autoComplete="family-name" placeholder="Smith" className="w-full rounded-lg border border-border bg-muted px-3.5 py-2.5 text-sm transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]" />
                  </div>
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-medium mb-1.5">Work email</label>
                  <input id="reg-email" name="email" type="email" required autoComplete="email" placeholder="jane@company.com" className="w-full rounded-lg border border-border bg-muted px-3.5 py-2.5 text-sm transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]" />
                </div>
                <div>
                  <label htmlFor="reg-password" className="block text-xs font-medium mb-1.5">Password</label>
                  <input id="reg-password" name="password" type="password" required autoComplete="new-password" minLength={12} placeholder="12+ characters" className="w-full rounded-lg border border-border bg-muted px-3.5 py-2.5 text-sm transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]" />
                  <div className="mt-1.5 flex gap-1" role="progressbar" aria-label="Password strength" aria-valuenow={50} aria-valuemin={0} aria-valuemax={100}>
                    {[1,2,3,4].map((i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full ${i <= 2 ? "bg-warning" : "bg-surface-3"}`} />
                    ))}
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">Use uppercase, numbers, and symbols for a strong password</p>
                </div>
                <button type="submit" className="w-full rounded-lg bg-[var(--brand-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-accent-foreground)] transition-colors hover:bg-[var(--brand-accent-hover)]">
                  Continue →
                </button>
                <FormConsent purpose="to create and manage your account" />
              </form>
            </div>
          )}

          {step === 2 && (
            <div>
              <h1 className="text-xl font-bold mb-1">Tell us about your organisation</h1>
              <p className="text-sm text-muted-foreground mb-6">We&apos;ll tailor your setup and compliance defaults</p>
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setStep(3); }}>
                <div>
                  <label htmlFor="reg-company" className="block text-xs font-medium mb-1.5">
                    <Building2 className="inline h-3.5 w-3.5 mr-1 text-muted-foreground" />
                    Company name
                  </label>
                  <input id="reg-company" name="company" type="text" required autoComplete="organization" placeholder="Acme Corp" className="w-full rounded-lg border border-border bg-muted px-3.5 py-2.5 text-sm transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]" />
                </div>
                <div>
                  <label htmlFor="reg-industry" className="block text-xs font-medium mb-1.5">Industry</label>
                  <select id="reg-industry" name="industry" required className="w-full rounded-lg border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]">
                    <option value="" className="bg-muted">Select industry...</option>
                    {INDUSTRIES.map((i) => <option key={i} value={i} className="bg-muted">{i}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">
                    <Users className="inline h-3.5 w-3.5 mr-1 text-muted-foreground" />
                    Security team size
                  </label>
                  <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Security team size">
                    {TEAM_SIZES.map((s) => (
                      <label key={s} className="rounded-lg border border-border px-2 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground cursor-pointer text-center has-[:checked]:border-[var(--brand-accent)] has-[:checked]:text-foreground">
                        <input type="radio" name="teamSize" value={s} className="sr-only" />
                        {s}
                      </label>
                    ))}
                  </div>
                </div>
                <fieldset>
                  <legend className="block text-xs font-medium mb-2">Compliance requirements (select all that apply)</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {["SOC2", "ISO 27001", "HIPAA", "PCI-DSS", "FedRAMP", "GDPR"].map((c) => (
                      <label key={c} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-border px-3 py-2 cursor-pointer hover:border-border transition-colors">
                        <input type="checkbox" name="compliance" value={c} className="h-5 w-5 accent-[var(--brand-accent)]" />
                        <span className="text-xs text-foreground font-mono">{c}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(1)} className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors">
                    Back
                  </button>
                  <button type="submit" className="flex-1 rounded-lg bg-[var(--brand-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-accent-foreground)] transition-colors hover:bg-[var(--brand-accent-hover)]">
                    Continue →
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 3 && (
            <div>
              <h1 className="text-xl font-bold mb-1">Secure your account</h1>
              <p className="text-sm text-muted-foreground mb-6">Two-factor authentication is required for all {SITE_CONFIG.name} accounts</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  // Demo UI only — in a real integration, create the account
                  // here and redirect to the dashboard on success.
                  router.push("/dashboard/");
                }}
              >
                <fieldset className="space-y-3 mb-6">
                  <legend className="sr-only">Two-factor authentication method</legend>
                  {[
                    { id: "totp", label: "Authenticator App", desc: "Any TOTP authenticator app (RFC 6238)", recommended: true },
                    { id: "sms",  label: "SMS / Text message", desc: "Receive a code via SMS", recommended: false },
                    { id: "hw",   label: "Hardware Security Key", desc: "Any FIDO2 / WebAuthn-compatible token", recommended: false },
                  ].map((method) => (
                    <label key={method.id} className="group flex items-start gap-3 rounded-xl border border-border p-4 cursor-pointer transition-colors hover:border-primary/30">
                      <input type="radio" name="twoFactor" value={method.id} defaultChecked={method.recommended} className="mt-0.5 accent-[var(--brand-accent)]" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{method.label}</span>
                          {method.recommended && <span className="badge-safe text-[10px] rounded-full px-2 py-0.5">Recommended</span>}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">{method.desc}</div>
                      </div>
                    </label>
                  ))}
                </fieldset>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(2)} className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors">
                    Back
                  </button>
                  <button type="submit" className="flex-1 rounded-lg bg-[var(--brand-accent)] px-4 py-2.5 text-center text-sm font-semibold text-[var(--brand-accent-foreground)] transition-colors hover:bg-[var(--brand-accent-hover)]">
                    Create Account
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login/" className="text-foreground font-medium transition-colors hover:text-primary">Sign in</Link>
        </p>
      </div>
    </main>
  );
}


