"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import Image from "next/image";
import { ChevronLeft, Stethoscope, User } from "lucide-react";
import { brandWordmark, cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

const WORDMARK = brandWordmark(SITE_CONFIG.name);

type Role = "provider" | "patient";

const SPECIALTIES = [
  "Internal Medicine",
  "Family Medicine",
  "Cardiology",
  "Oncology",
  "Pediatrics",
  "Neurology",
  "Psychiatry",
  "Emergency Medicine",
  "Surgery",
  "Radiology",
  "Other",
];

const inputClass =
  "h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-transparent focus:outline-none focus:ring-2 focus:ring-ring";

const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

export default function RegisterPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<Role | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const reduced = !useMotionSafe();
  const router = useRouter();

  /* ── Provider fields ────────────────────────────────────────────── */
  const [pName, setPName] = useState("");
  const [pEmail, setPEmail] = useState("");
  const [pLicense, setPLicense] = useState("");
  const [pSpecialty, setPSpecialty] = useState("");
  const [pPractice, setPPractice] = useState("");
  const [pPass, setPPass] = useState("");
  const [pConfirm, setPConfirm] = useState("");

  /* ── Patient fields ─────────────────────────────────────────────── */
  const [ptFirst, setPtFirst] = useState("");
  const [ptLast, setPtLast] = useState("");
  const [ptEmail, setPtEmail] = useState("");
  const [ptDob, setPtDob] = useState("");
  const [ptPass, setPtPass] = useState("");
  const [ptConfirm, setPtConfirm] = useState("");

  function selectRole(r: Role) {
    setRole(r);
    setStep(2);
  }

  function handleBack() {
    setStep(1);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push("/dashboard/patient-timeline");
    }, 1500);
  }

  const submitBtn = (label: string) => (
    <button
      type="submit"
      disabled={isLoading}
      className={cn(
        "mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary",
        "text-sm font-semibold text-primary-foreground",
        "transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60",
      )}
    >
      {isLoading ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" aria-hidden="true" />
          Creating account…
        </>
      ) : (
        label
      )}
    </button>
  );

  return (
    <main id="main-content" className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-2 text-xl font-bold text-foreground"
        >
          <Image src="/logo.png" alt="" width={32} height={32} className="h-8" style={{ width: "auto" }} aria-hidden="true" />
          <span>{WORDMARK.lead}<span className="text-primary">{WORDMARK.accent}</span></span>
        </Link>

        {/* Step indicator */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {([1, 2] as const).map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                  s <= step
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {s}
              </div>
              {s < 2 && (
                <div
                  className={cn(
                    "h-0.5 w-16 transition-colors",
                    step > 1 ? "bg-primary" : "bg-border",
                  )}
                />
              )}
            </div>
          ))}
          <span className="ml-2 text-xs text-muted-foreground">
            Step {step} of 2
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <AnimatePresence mode="wait">
            {/* ── Step 1: Role selection ────────────────────────────── */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={false}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduced ? 0 : -32 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="p-8"
              >
                <h2 className="mb-2 text-2xl font-bold text-foreground">
                  Create your account
                </h2>
                <p className="mb-8 text-sm text-muted-foreground">
                  Tell us how you&apos;ll use {SITE_CONFIG.name}
                </p>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    {
                      r: "provider" as Role,
                      label: "I'm a Provider",
                      sub: "Clinician, specialist, or care team",
                      Icon: Stethoscope,
                    },
                    {
                      r: "patient" as Role,
                      label: "I'm a Patient",
                      sub: "Managing my own health",
                      Icon: User,
                    },
                  ].map(({ r, label, sub, Icon }) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => selectRole(r)}
                      className={cn(
                        "flex flex-col items-center gap-3 rounded-xl border-2 p-6 transition-all",
                        "hover:border-primary hover:bg-accent/30",
                        role === r
                          ? "border-primary bg-accent/40"
                          : "border-border bg-card",
                      )}
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                        <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-semibold text-foreground">{label}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Provider form ─────────────────────────────── */}
            {step === 2 && role === "provider" && (
              <motion.div
                key="step2-provider"
                initial={false}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduced ? 0 : 32 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="p-8"
              >
                <div className="mb-6 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label="Go back"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">Provider details</h2>
                    <p className="text-xs text-muted-foreground">Set up your clinical account</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="p-name" className={labelClass}>Full Name</label>
                    <input id="p-name" type="text" required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Dr. Jane Smith" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="p-email" className={labelClass}>Email address</label>
                    <input id="p-email" type="email" required value={pEmail} onChange={(e) => setPEmail(e.target.value)} placeholder="dr.smith@hospital.org" className={inputClass} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="p-license" className={labelClass}>Medical License #</label>
                      <input id="p-license" type="text" required value={pLicense} onChange={(e) => setPLicense(e.target.value)} placeholder="MD123456" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="p-specialty" className={labelClass}>Specialty</label>
                      <select
                        id="p-specialty"
                        required
                        value={pSpecialty}
                        onChange={(e) => setPSpecialty(e.target.value)}
                        className={cn(inputClass, "appearance-none")}
                      >
                        <option value="">Select…</option>
                        {SPECIALTIES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="p-practice" className={labelClass}>Practice / Hospital Name</label>
                    <input id="p-practice" type="text" required value={pPractice} onChange={(e) => setPPractice(e.target.value)} placeholder="Metro General Hospital" className={inputClass} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="p-pass" className={labelClass}>Password</label>
                      <input id="p-pass" type="password" required value={pPass} onChange={(e) => setPPass(e.target.value)} placeholder="••••••••" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="p-confirm" className={labelClass}>Confirm Password</label>
                      <input id="p-confirm" type="password" required value={pConfirm} onChange={(e) => setPConfirm(e.target.value)} placeholder="••••••••" className={inputClass} />
                    </div>
                  </div>
                  {submitBtn("Create Provider Account")}
                </form>
              </motion.div>
            )}

            {/* ── Step 2: Patient form ──────────────────────────────── */}
            {step === 2 && role === "patient" && (
              <motion.div
                key="step2-patient"
                initial={false}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduced ? 0 : 32 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="p-8"
              >
                <div className="mb-6 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label="Go back"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">Patient details</h2>
                    <p className="text-xs text-muted-foreground">Set up your health account</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pt-first" className={labelClass}>First Name</label>
                      <input id="pt-first" type="text" required value={ptFirst} onChange={(e) => setPtFirst(e.target.value)} placeholder="Jane" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="pt-last" className={labelClass}>Last Name</label>
                      <input id="pt-last" type="text" required value={ptLast} onChange={(e) => setPtLast(e.target.value)} placeholder="Smith" className={inputClass} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="pt-email" className={labelClass}>Email address</label>
                    <input id="pt-email" type="email" required value={ptEmail} onChange={(e) => setPtEmail(e.target.value)} placeholder="jane@email.com" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="pt-dob" className={labelClass}>Date of Birth</label>
                    <input id="pt-dob" type="date" required value={ptDob} onChange={(e) => setPtDob(e.target.value)} className={inputClass} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pt-pass" className={labelClass}>Password</label>
                      <input id="pt-pass" type="password" required value={ptPass} onChange={(e) => setPtPass(e.target.value)} placeholder="••••••••" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="pt-confirm" className={labelClass}>Confirm Password</label>
                      <input id="pt-confirm" type="password" required value={ptConfirm} onChange={(e) => setPtConfirm(e.target.value)} placeholder="••••••••" className={inputClass} />
                    </div>
                  </div>
                  {submitBtn("Create Patient Account")}
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login/" className="font-medium text-primary underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
