"use client";

import { useState } from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SITE_CONFIG } from "@/config/site";

export default function RegisterPage() {
  const [step, setStep] = useState<1 | 2>(1);

  return (
    <main id="main-content" className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="mb-10 flex items-center justify-center gap-2 font-bold text-foreground">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span>{SITE_CONFIG.name}</span>
        </Link>

        {/* Progress */}
        <div className="mb-8 flex items-center gap-2">
          {[1, 2].map((s) => (
            <div key={s} className="flex flex-1 items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  s <= step ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground"
                }`}
              >
                {s}
              </div>
              <span className={`text-xs ${s <= step ? "text-foreground" : "text-muted-foreground"}`}>
                {s === 1 ? "Account" : "Company"}
              </span>
              {s < 2 && <div className="h-px flex-1 bg-border" />}
            </div>
          ))}
        </div>

        <h1 className="text-2xl font-bold text-foreground">
          {step === 1 ? "Create your account" : "Your company"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login/" className="text-primary underline">Sign in</Link>
        </p>

        {step === 1 ? (
          <form
            className="mt-8 space-y-5"
            onSubmit={(e) => { e.preventDefault(); setStep(2); }}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="first">First name</Label>
                <Input id="first" placeholder="Alex" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="last">Last name</Label>
                <Input id="last" placeholder="Rivera" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Work email</Label>
              <Input id="email" type="email" placeholder="you@company.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="Min. 8 characters" />
            </div>
            <Button type="submit" className="w-full">Continue</Button>
          </form>
        ) : (
          <form className="mt-8 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="company">Company name</Label>
              <Input id="company" placeholder="Acme Corp" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ein">EIN / Tax ID</Label>
              <Input id="ein" placeholder="XX-XXXXXXX" className="num" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="size">Company size</Label>
              <select
                id="size"
                className="flex h-9 w-full rounded-md border border-border bg-input px-3 py-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select team size</option>
                <option>1–10 employees</option>
                <option>11–50 employees</option>
                <option>51–200 employees</option>
                <option>201–1,000 employees</option>
                <option>1,000+ employees</option>
              </select>
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setStep(1)}
              >
                Back
              </Button>
              <Button type="submit" className="flex-1">Start free trial</Button>
            </div>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-muted-foreground">
          By continuing, you agree to our{" "}
          <Link href="/terms/" className="hover:text-foreground underline underline-offset-2">Terms</Link>
          {" "}and{" "}
          <Link href="/privacy/" className="hover:text-foreground underline underline-offset-2">Privacy Policy</Link>.
        </p>
      </div>
    </main>
  );
}
