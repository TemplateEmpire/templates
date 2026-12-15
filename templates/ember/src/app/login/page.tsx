"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SITE_CONFIG } from "@/config/site";
import { Logo } from "@/components/ui/logo";

/** Demo mode shows shortcuts into the dashboard without signing in. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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
          <h1 className="font-display font-extrabold text-3xl text-(--fg) mb-2">Welcome back</h1>
          <p className="text-sm text-(--muted-fg) mb-8">Sign in to your {SITE_CONFIG.name} account</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-(--fg) mb-1.5">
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
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-(--fg)">
                  Password
                </label>
                <Link
                  href="/forgot-password/"
                  className="text-xs text-(--primary) underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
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
            <Button type="submit" className="w-full" size="lg">
              Sign in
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

          {/* "Explore workspace" demo shortcut — gated behind IS_DEMO so
              production builds dead-code-eliminate the block. */}
          {IS_DEMO && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-(--border)" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-(--bg) px-3 text-(--muted-fg)">or</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setTimeout(() => router.push("/dashboard/"), 400);
                }}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-lg border border-(--primary)/30 bg-(--primary)/10 px-4 h-11 text-sm font-medium text-(--primary) hover:bg-(--primary)/20 transition-colors disabled:opacity-60"
              >
                <Zap className="h-4 w-4" />
                Explore workspace: No account needed
              </button>
            </>
          )}

          <p className="text-center text-sm text-(--muted-fg) mt-6">
            Don&apos;t have an account?{" "}
            <Link href="/register/" className="text-(--primary) font-medium underline">
              Sign up →
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
