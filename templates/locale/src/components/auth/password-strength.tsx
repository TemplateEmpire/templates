/* DEMO_CONTENT
 * PasswordStrength — visual indicator for the login form. Shows a 4-bar
 * meter and a per-criterion checklist (8+ chars / uppercase / number /
 * symbol). The register page ships its own variant with score-coloured
 * label + abbreviated checks; keeping them separate avoids over-coupling
 * two different copy treatments.
 */
"use client";

import { Check } from "lucide-react";

interface PasswordStrengthProps {
  password: string;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const checks = [
    { label: "8+ characters", pass: password.length >= 8 },
    { label: "Uppercase", pass: /[A-Z]/.test(password) },
    { label: "Number", pass: /\d/.test(password) },
    { label: "Symbol", pass: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.pass).length;
  const colors = [
    "bg-[var(--severity-error)]",
    "bg-[var(--severity-warning)]",
    "bg-[var(--severity-warning)]",
    "bg-[var(--severity-success)]",
    "bg-[var(--severity-success)]",
  ];

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${i < score ? colors[score] : "bg-white/10"}`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {checks.map((c) => (
          <span
            key={c.label}
            className={`flex items-center gap-1 text-xs ${
              c.pass ? "text-[var(--severity-success)]" : "text-[var(--text-tertiary)]"
            }`}
          >
            {c.pass ? (
              <Check className="h-2.5 w-2.5" />
            ) : (
              <span className="inline-block h-2.5 w-2.5 rounded-full border border-white/20" />
            )}
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}
