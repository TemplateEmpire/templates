"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Smartphone } from "lucide-react";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";

const AmbientGlow = dynamic(
  () => import("@/components/ui/ambient-glow").then((m) => ({ default: m.AmbientGlow })),
  { ssr: false },
);

export default function TwoFactorPage() {
  const router = useRouter();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  function handleInput(i: number, val: string) {
    if (!/^\d?$/.test(val)) return;
    const next = [...code];
    next[i] = val;
    setCode(next);
    if (val && i < 5) inputs.current[i + 1]?.focus();
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !code[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  }

  return (
    <main id="main-content" className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="grid-bg absolute inset-0 opacity-40" />
        <div className="hidden dark:block absolute inset-0 h-full w-full">
          <AmbientGlow centre={[0.5, 0.5]} radius={[0.45, 0.35]} intensity={0.15} />
        </div>
        <div className="dark:hidden absolute left-1/2 top-1/2 h-[400px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--brand-glow-whisper)] blur-[100px]" />
      </div>

      {/* Entry animation: CSS-first .animate-fade-up (see globals.css). */}
      <div className="animate-fade-up relative w-full max-w-sm text-center">
        <Link href="/" className="inline-flex items-center gap-2 mb-10 justify-center">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-primary/30 bg-primary/10">
            <Shield className="h-4 w-4 text-primary" />
          </div>
          <span className="text-lg font-semibold">Shield<span className="text-primary">Ops</span></span>
        </Link>

        <div className="rounded-xl border border-border bg-surface-1 p-8">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-info/30 bg-info/10">
            <Smartphone className="h-7 w-7 text-info" />
          </div>

          <h1 className="text-xl font-bold mb-2">Two-factor authentication</h1>
          <p className="text-sm text-muted-foreground mb-8">
            Enter the 6-digit code from your authenticator app to verify your identity.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              // Demo UI only — in a real integration, verify the OTP here
              // and route to the dashboard on success.
              router.push("/dashboard/");
            }}
          >
            {/* OTP inputs — only the first input declares autocomplete="one-time-code"
                so browsers fill the whole code from SMS / authenticator apps without
                repeating the token on every field. */}
            <div className="flex items-center justify-center gap-2 mb-8">
              {code.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { inputs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  name={i === 0 ? "otp" : undefined}
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  aria-label={`Digit ${i + 1} of 6`}
                  onChange={(e) => handleInput(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  className="h-12 w-10 rounded-lg border border-border bg-surface-2 text-center text-lg font-bold font-mono transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]"
                />
              ))}
            </div>

            <button
              type="submit"
              className="mb-4 block w-full rounded-lg bg-[var(--brand-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-accent-foreground)] transition-colors hover:bg-[var(--brand-accent-hover)]"
            >
              Verify & Sign In
            </button>

            <button type="button" className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors">
              Resend code · <span className="text-info font-mono">0:59</span>
            </button>
          </form>
        </div>

        <div className="mt-6 space-y-2 text-xs text-muted-foreground">
          <p>Lost access to your authenticator?{" "}
            <Link href="/login/" className="text-info hover:underline">Use a recovery code</Link>
          </p>
          <p>
            <Link href="/login/" className="hover:text-foreground transition-colors">← Back to sign in</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

