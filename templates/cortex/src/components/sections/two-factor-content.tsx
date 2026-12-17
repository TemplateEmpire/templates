import Link from "next/link";
import { Shield } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site";

export function TwoFactorContent() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-16 px-4 relative">
      <AmbientGlow
        color={[0.35, 0.12, 0.72]}
        centre={[0.5, 0.5]}
        radius={0.5}
        intensity={0.08}
      />
      <div className="relative z-10 w-full max-w-sm animate-fade-up">
        <div className="panel p-8">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-(--brand-violet-muted) border border-(--border-accent) mx-auto mb-5">
            <Shield className="w-5 h-5 text-(--brand-violet)" aria-hidden="true" />
          </div>
          <h1 className="text-lg font-bold text-(--text-primary) text-center mb-2">
            Two-Factor Authentication
          </h1>
          <p className="text-xs text-(--text-secondary) text-center mb-6">
            Enter the 6-digit code from your authenticator app.
          </p>

          <div className="flex justify-center gap-2 mb-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <input
                key={i}
                type="text"
                maxLength={1}
                inputMode="numeric"
                aria-label={`Digit ${i + 1}`}
                className="w-10 h-12 text-center text-lg font-mono bg-(--bg-elevated) border border-(--border-default) rounded-md text-(--text-primary) focus:outline-none focus:border-(--brand-violet) transition-colors"
              />
            ))}
          </div>

          <button
            type="button"
            className="w-full px-4 py-2.5 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-sm font-semibold hover:opacity-90 transition-opacity mb-4"
          >
            Verify
          </button>

          <div className="flex items-center justify-between">
            <Link
              href="/login/"
              className="text-xs text-(--text-tertiary) hover:text-(--text-primary) transition-colors"
            >
              Back to login
            </Link>
            <button
              type="button"
              className="text-xs text-(--brand-violet) hover:underline"
            >
              Use recovery code
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-(--text-tertiary) mt-6">
          {SITE_CONFIG.name} - Secure verification
        </p>
      </div>
    </div>
  );
}
