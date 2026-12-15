"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SITE_CONFIG } from "@/config/site";
import { Logo } from "@/components/ui/logo";

const STEPS = [
  { num: 1, label: "Account" },
  { num: 2, label: "Workspace" },
  { num: 3, label: "Invite" },
] as const;

function StepIndicator({ current }: { current: number }) {
  return (
    <div
      role="status"
      aria-label={`Step ${current} of ${STEPS.length}`}
      aria-live="polite"
      className="flex items-center gap-2 mb-8"
    >
      {STEPS.map((step, i) => {
        const done = current > step.num;
        const active = current === step.num;
        return (
          <div key={step.num} className="flex items-center gap-2">
            <div className="flex items-center gap-1.5" aria-current={active ? "step" : undefined}>
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  done
                    ? "bg-(--primary) text-(--primary-fg)"
                    : active
                      ? "bg-(--primary) text-(--primary-fg)"
                      : "bg-(--muted) text-(--muted-fg)"
                }`}
              >
                {done ? <Check size={12} /> : step.num}
              </div>
              <span
                className={`text-xs font-medium ${active ? "text-(--fg)" : done ? "text-(--fg)" : "text-(--muted-fg)"}`}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`h-px w-6 transition-colors ${current > step.num ? "bg-(--primary)" : "bg-(--border)"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function RegisterPage() {
  const [step, setStep] = useState(1);

  // Step 1 state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);

  // Step 2 state
  const [workspaceName, setWorkspaceName] = useState("");
  const [workspaceSlug, setWorkspaceSlug] = useState("");

  // Step 3 state
  const [inviteEmails, setInviteEmails] = useState(["", "", ""]);

  function toSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 32);
  }

  function handleStep1(e: React.FormEvent) {
    e.preventDefault();
    setStep(2);
  }

  function handleStep2(e: React.FormEvent) {
    e.preventDefault();
    setStep(3);
  }

  function handleStep3(e: React.FormEvent) {
    e.preventDefault();
  }

  function handleWorkspaceNameChange(val: string) {
    setWorkspaceName(val);
    setWorkspaceSlug(toSlug(val));
  }

  function updateInviteEmail(index: number, val: string) {
    setInviteEmails((prev) => prev.map((v, i) => (i === index ? val : v)));
  }

  return (
    <main id="main-content" className="min-h-screen flex">
      {/* Left decorative panel */}
      <div
        className="hidden md:flex md:w-1/2 flex-col justify-between p-10 lg:p-12"
        style={{ backgroundImage: "var(--gradient-hero)" }}
      >
        <Logo white />
        <div className="text-white">
          <p className="font-display font-extrabold text-4xl lg:text-5xl mb-4 leading-tight">
            Build. Ship. Grow.
          </p>
          <p className="text-white/70 text-lg">
            The modern platform that helps startups move from idea to launch in days, not months.
          </p>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
          <p className="text-white/90 text-sm italic leading-relaxed mb-4">
            &ldquo;{SITE_CONFIG.name} transformed how our team ships campaigns. We went from
            2-week cycles to launching every single day.&rdquo;
          </p>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white text-sm font-bold">
              SW
            </div>
            <div>
              <p className="text-white text-sm font-semibold">Sarah Whitmore</p>
              <p className="text-white/60 text-xs">VP Growth, Growspark</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 bg-(--bg)">
        <div className="w-full max-w-sm">
          <div className="md:hidden mb-8">
            <Logo />
          </div>

          <StepIndicator current={step} />

          {/* Step 1: Account */}
          {step === 1 && (
            <>
              <h1 className="font-display font-extrabold text-3xl text-(--fg) mb-2">
                Create your account
              </h1>
              <p className="text-sm text-(--muted-fg) mb-8">
                Start your 14-day free trial. No credit card required.
              </p>

              <form onSubmit={handleStep1} className="space-y-4">
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-sm font-medium text-(--fg) mb-1.5"
                  >
                    Full name
                  </label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Sarah Whitmore"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-(--fg) mb-1.5"
                  >
                    Email
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@startup.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-sm font-medium text-(--fg) mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-(--muted-fg) hover:text-(--fg) min-h-[44px] min-w-[44px] flex items-center justify-center"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="confirm-password"
                    className="block text-sm font-medium text-(--fg) mb-1.5"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      type={showConfirm ? "text" : "password"}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-(--muted-fg) hover:text-(--fg) min-h-[44px] min-w-[44px] flex items-center justify-center"
                      aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    required
                    className="mt-0.5 w-4 h-4 rounded accent-(--primary) shrink-0"
                  />
                  <span className="text-xs text-(--muted-fg) leading-relaxed">
                    I agree to the{" "}
                    <Link href="/terms/" className="text-(--primary) underline font-medium">
                      Terms
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy/" className="text-(--primary) underline font-medium">
                      Privacy Policy
                    </Link>
                  </span>
                </label>
                <Button type="submit" className="w-full" size="lg">
                  Create account
                </Button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-(--border)" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-(--bg) px-3 text-(--muted-fg)">or continue with</span>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  className="w-full flex items-center justify-center gap-3 rounded-lg border border-(--border) bg-(--card) px-4 h-10 text-sm font-medium text-(--fg) hover:bg-(--muted) transition-colors"
                >
                  Continue with SSO
                </button>
              </div>
            </>
          )}

          {/* Step 2: Workspace */}
          {step === 2 && (
            <>
              <h1 className="font-display font-extrabold text-3xl text-(--fg) mb-2">
                Set up your workspace
              </h1>
              <p className="text-sm text-(--muted-fg) mb-8">
                This is where your team will collaborate. You can change it later.
              </p>
              <form onSubmit={handleStep2} className="space-y-4">
                <div>
                  <label
                    htmlFor="workspaceName"
                    className="block text-sm font-medium text-(--fg) mb-1.5"
                  >
                    Workspace name
                  </label>
                  <Input
                    id="workspaceName"
                    type="text"
                    placeholder="Acme Inc."
                    value={workspaceName}
                    onChange={(e) => handleWorkspaceNameChange(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="workspaceSlug"
                    className="block text-sm font-medium text-(--fg) mb-1.5"
                  >
                    Workspace URL
                  </label>
                  <div className="flex items-center rounded-lg border border-(--border) bg-(--input) overflow-hidden focus-within:ring-2 focus-within:ring-(--ring) focus-within:ring-offset-1">
                    <span className="px-3 text-sm text-(--muted-fg) shrink-0 select-none">
                      ember.example/
                    </span>
                    <input
                      id="workspaceSlug"
                      type="text"
                      placeholder="acme-inc"
                      value={workspaceSlug}
                      onChange={(e) => setWorkspaceSlug(toSlug(e.target.value))}
                      required
                      className="flex-1 h-10 bg-transparent text-sm text-(--fg) placeholder:text-(--muted-fg) focus:outline-none pr-3"
                    />
                  </div>
                  <p className="text-xs text-(--muted-fg) mt-1.5">
                    Only lowercase letters, numbers, and hyphens.
                  </p>
                </div>
                <Button type="submit" className="w-full" size="lg">
                  Continue
                </Button>
              </form>
            </>
          )}

          {/* Step 3: Invite */}
          {step === 3 && (
            <>
              <h1 className="font-display font-extrabold text-3xl text-(--fg) mb-2">
                Invite your team
              </h1>
              <p className="text-sm text-(--muted-fg) mb-8">
                Collaboration is better together. Invite up to 3 teammates now.
              </p>
              <form onSubmit={handleStep3} className="space-y-4">
                {inviteEmails.map((val, i) => (
                  <div key={i}>
                    <label
                      htmlFor={`invite-${i}`}
                      className="block text-sm font-medium text-(--fg) mb-1.5"
                    >
                      Teammate {i + 1}
                      {i === 0 ? "" : " (optional)"}
                    </label>
                    <Input
                      id={`invite-${i}`}
                      type="email"
                      placeholder={`teammate${i + 1}@startup.com`}
                      value={val}
                      onChange={(e) => updateInviteEmail(i, e.target.value)}
                      required={i === 0}
                    />
                  </div>
                ))}
                <Button type="submit" className="w-full" size="lg">
                  Finish setup
                </Button>
              </form>
              <div className="mt-4 text-center">
                <Link
                  href="/dashboard/"
                  className="text-sm text-(--muted-fg) hover:text-(--fg) transition-colors"
                >
                  Skip for now →
                </Link>
              </div>
            </>
          )}

          <p className="text-center text-sm text-(--muted-fg) mt-8">
            Already have an account?{" "}
            <Link href="/login/" className="text-(--primary) font-medium underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
