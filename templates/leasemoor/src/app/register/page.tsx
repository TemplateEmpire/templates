"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, ArrowRight, Building2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormConsent } from "@/components/ui/form-consent";
import { SITE_CONFIG } from "@/lib/site";
import { cn } from "@/lib/utils";

type AccountType = "agent" | "manager";

export default function RegisterPage() {
  const [accountType, setAccountType] = useState<AccountType>("agent");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div
      className="min-h-dvh flex items-center justify-center px-4 py-16"
      style={{ background: "var(--bg-deep)" }}
    >
      <div className="w-full max-w-sm">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center justify-center gap-2 mb-10"
          aria-label={`${SITE_CONFIG.name} home`}
        >
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}
            aria-hidden="true"
          >
            <Building2 size={16} strokeWidth={2.5} />
          </div>
          <span
            className="font-display font-semibold text-lg"
            style={{ color: "var(--text-primary)" }}
          >
            {SITE_CONFIG.name}
          </span>
        </Link>

        <div
          className="rounded-2xl border p-8"
          style={{
            background: "var(--bg-surface)",
            borderColor: "var(--scrim-white-08)",
          }}
        >
          <h1
            className="font-display text-xl font-bold mb-1"
            style={{ color: "var(--text-primary)" }}
          >
            Start your free trial
          </h1>
          <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
            14 days free, no credit card required
          </p>

          {/* Account type selector */}
          <fieldset className="mb-5">
            <legend className="text-xs font-medium mb-2" style={{ color: "var(--text-secondary)" }}>
              I am a…
            </legend>
            <div className="grid grid-cols-2 gap-2" role="group">
              {(
                [
                  { value: "agent", label: "Solo agent", icon: User },
                  { value: "manager", label: "Property manager", icon: Building2 },
                ] as { value: AccountType; label: string; icon: React.ElementType }[]
              ).map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAccountType(value)}
                  aria-pressed={accountType === value}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors text-left",
                  )}
                  style={{
                    background: accountType === value ? "var(--brand-accent-subtle)" : "var(--bg-elevated)",
                    borderColor: accountType === value ? "var(--brand-accent)" : "var(--scrim-white-10)",
                    color: accountType === value ? "var(--brand-accent-text)" : "var(--text-secondary)",
                  }}
                >
                  <Icon size={14} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Form */}
          <form onSubmit={(e) => e.preventDefault()} className="space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="reg-first" className="text-xs mb-1.5">
                  First name
                </Label>
                <Input
                  id="reg-first"
                  type="text"
                  autoComplete="given-name"
                  required
                  placeholder="Alex"
                />
              </div>
              <div>
                <Label htmlFor="reg-last" className="text-xs mb-1.5">
                  Last name
                </Label>
                <Input
                  id="reg-last"
                  type="text"
                  autoComplete="family-name"
                  required
                  placeholder="Rivera"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="reg-email" className="text-xs mb-1.5">
                Work email
              </Label>
              <Input
                id="reg-email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@brokerage.com"
              />
            </div>

            <div>
              <Label htmlFor="reg-password" className="text-xs mb-1.5">
                Password
              </Label>
              <Input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Min. 8 characters"
                trailingIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                }
              />
            </div>

            <Button type="submit" className="w-full mt-2">
              Create account
              <ArrowRight size={15} />
            </Button>

            <FormConsent purpose="to create and manage your account" className="text-center" />
          </form>

          <p className="mt-6 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
            Already have an account?{" "}
            <Link href="/login/" style={{ color: "var(--brand-accent-text)" }} className="underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
