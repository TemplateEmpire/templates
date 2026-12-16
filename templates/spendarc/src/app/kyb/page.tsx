"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import { Zap, Building2, UserCheck, CheckCircle2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SITE_CONFIG } from "@/config/site";

const STEPS = [
  { num: 1, label: "Business", icon: Building2 },
  { num: 2, label: "Identity", icon: UserCheck },
  { num: 3, label: "Review", icon: CheckCircle2 },
];

export default function KybPage() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const rm = !useMotionSafe();

  return (
    <main id="main-content" className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <Link href="/" className="mb-10 flex items-center justify-center gap-2 font-bold text-foreground">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span>{SITE_CONFIG.name}</span>
        </Link>

        <div className="rounded-xl border border-border bg-card p-8">
          {/* Step indicators */}
          <div className="mb-8 flex items-center justify-center gap-2">
            {STEPS.map((s, i) => (
              <div key={s.num} className="flex items-center gap-2">
                <button
                  aria-label={`Step ${s.num}: ${s.label}`}
                  onClick={() => s.num < step && setStep(s.num)}
                  className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                    s.num < step
                      ? "bg-[var(--credit)] text-white"
                      : s.num === step
                      ? "bg-primary text-primary-foreground"
                      : "border border-border text-muted-foreground"
                  }`}
                >
                  {s.num < step ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <s.icon className="h-4 w-4" />
                  )}
                </button>
                <span className={`hidden text-xs sm:block ${s.num === step ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                  {s.label}
                </span>
                {i < STEPS.length - 1 && (
                  <div className={`mx-2 h-px w-10 sm:w-16 ${s.num < step ? "bg-[var(--credit)]" : "bg-border"}`} />
                )}
              </div>
            ))}
          </div>

          {/* Progress bar */}
          <div className="mb-8 h-1.5 rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full bg-primary"
              animate={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
              transition={{ duration: rm ? 0 : 0.4, ease: "easeOut" }}
            />
          </div>

          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="submitted"
                initial={{}}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: rm ? 0 : 0.3 }}
                className="flex flex-col items-center gap-4 py-8 text-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--credit)_15%,transparent)]">
                  <CheckCircle2 className="h-8 w-8 text-[var(--credit)]" />
                </div>
                <h1 className="text-xl font-bold text-foreground">Verification submitted</h1>
                <p className="text-sm text-muted-foreground">
                  Your business verification is under review. We&apos;ll notify you within 1 business day.
                </p>
                <Link href="/dashboard/">
                  <Button className="mt-4">Go to dashboard</Button>
                </Link>
              </motion.div>
            ) : step === 1 ? (
              <motion.div
                key="step1"
                initial={{}}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: rm ? 0 : -20 }}
                transition={{ duration: rm ? 0 : 0.25 }}
              >
                <h1 className="mb-6 text-xl font-bold text-foreground">Business information</h1>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="kyb-company-name">Legal company name</Label>
                    <Input id="kyb-company-name" placeholder="Acme Corp, Inc." />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="kyb-ein">EIN / Tax ID</Label>
                      <Input id="kyb-ein" placeholder="XX-XXXXXXX" className="num" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="kyb-inc-state">Incorporation state</Label>
                      <Input id="kyb-inc-state" placeholder="Delaware" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="kyb-industry">Industry</Label>
                    <select id="kyb-industry" className="flex h-9 w-full rounded-md border border-border bg-input px-3 py-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <option value="">Select industry</option>
                      <option>Technology / SaaS</option>
                      <option>Financial Services</option>
                      <option>Healthcare</option>
                      <option>Retail / E-commerce</option>
                      <option>Professional Services</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="kyb-website">Business website</Label>
                    <Input id="kyb-website" type="url" placeholder="https://acme.com" />
                  </div>
                </div>
                <Button className="mt-8 w-full" onClick={() => setStep(2)}>
                  Continue to identity verification
                </Button>
              </motion.div>
            ) : step === 2 ? (
              <motion.div
                key="step2"
                initial={{}}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: rm ? 0 : -20 }}
                transition={{ duration: rm ? 0 : 0.25 }}
              >
                <h1 className="mb-6 text-xl font-bold text-foreground">Identity verification</h1>
                <p className="mb-6 text-sm text-muted-foreground">
                  As a beneficial owner (25%+ ownership), we need to verify your identity.
                </p>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="kyb-first-name">Legal first name</Label>
                      <Input id="kyb-first-name" placeholder="Alex" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="kyb-last-name">Legal last name</Label>
                      <Input id="kyb-last-name" placeholder="Rivera" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="kyb-dob">Date of birth</Label>
                      <Input id="kyb-dob" type="date" className="num" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="kyb-ssn">Last 4 of SSN</Label>
                      <Input id="kyb-ssn" placeholder="••••" maxLength={4} className="num" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="kyb-address">Business address</Label>
                    <Input id="kyb-address" placeholder="123 Main St, San Francisco, CA 94105" />
                  </div>
                  {/* Document upload zone */}
                  <div className="space-y-1.5">
                    <Label htmlFor="kyb-gov-id">Government ID</Label>
                    <div className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border px-4 py-8 transition-colors hover:border-primary/40">
                      <Upload className="h-6 w-6 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Drop your passport or driver&apos;s license here
                      </span>
                      <span className="text-xs text-muted-foreground">PDF, JPG, PNG up to 10MB</span>
                    </div>
                  </div>
                </div>
                <div className="mt-8 flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Back</Button>
                  <Button className="flex-1" onClick={() => setStep(3)}>Review submission</Button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="step3"
                initial={{}}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: rm ? 0 : -20 }}
                transition={{ duration: rm ? 0 : 0.25 }}
              >
                <h1 className="mb-6 text-xl font-bold text-foreground">Review &amp; submit</h1>
                <div className="space-y-3 rounded-lg border border-border bg-card/50 p-5">
                  {[
                    { label: "Company", value: "Acme Corp, Inc." },
                    { label: "EIN", value: "XX-XXXXXXX" },
                    { label: "Incorporation", value: "Delaware" },
                    { label: "Director", value: "Alex Rivera" },
                    { label: "ID document", value: "Uploaded ✓" },
                  ].map((row) => (
                    <div key={row.label} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{row.label}</span>
                      <span className="font-medium text-foreground">{row.value}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-start gap-2">
                  <input type="checkbox" id="tos" className="mt-0.5 accent-primary" />
                  <label htmlFor="tos" className="text-xs text-muted-foreground">
                    I confirm the information above is accurate and I agree to the{" "}
                    <Link href="/terms/" className="text-primary underline">Terms of Service</Link>
                    {" "}and{" "}
                    <Link href="/privacy/" className="text-primary underline">Privacy Policy</Link>.
                  </label>
                </div>
                <div className="mt-8 flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setStep(2)}>Back</Button>
                  <Button className="flex-1" onClick={() => setSubmitted(true)}>Submit verification</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
