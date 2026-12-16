"use client";

/**
 * feature-bento-cards.tsx
 * Small visual sub-components used inside FeatureBento bento cards.
 * Extracted from feature-bento.tsx to keep that file within the 400-line limit.
 */

const SCOPE_DATA = [
  { label: "Scope 1", pct: 18, color: "var(--scope-1)" },
  { label: "Scope 2", pct: 12, color: "var(--scope-2)" },
  { label: "Scope 3", pct: 70, color: "var(--scope-3)" },
] as const;

export function MiniScopeChart() {
  return (
    <div className="mt-4 flex flex-col gap-2">
      {SCOPE_DATA.map((s) => (
        <div key={s.label} className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
          <span className="w-14 text-xs text-muted-foreground">{s.label}</span>
          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${s.pct}%`, backgroundColor: s.color }} />
          </div>
          <span className="text-xs font-mono text-foreground tabular-nums w-8 text-right">{s.pct}%</span>
        </div>
      ))}
    </div>
  );
}

/* DEMO_CONTENT
 * FRAMEWORKS below are sample placeholders. The previous template
 * hardcoded CSRD / TCFD / GRI / SBTi / CDP / SEC compliance chips on the
 * homepage bento grid as "compliance badges" — same Green Claims Code §4
 * + FTC Green Guides risk as compliance-badges.tsx. Only list frameworks
 * your platform genuinely supports. */
const FRAMEWORKS = [
  "CSRD", "GHG Protocol", "TCFD", "SBTi", "CDP", "GRI",
] as const;

export function ComplianceBadges() {
  return (
    <div className="mt-4 flex flex-wrap gap-1.5">
      {FRAMEWORKS.map((b) => (
        <span key={b} className="rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          {b}
        </span>
      ))}
    </div>
  );
}

const INTEGRATIONS = ["SAP", "SF", "ORC", "WD", "M365", "+35"] as const;

export function MiniIntegrations() {
  return (
    <div className="mt-4 flex flex-wrap gap-1.5">
      {INTEGRATIONS.map((name) => (
        <span key={name} className="rounded-md border border-border bg-muted/60 px-2 py-1 text-[10px] font-mono font-medium text-muted-foreground">
          {name}
        </span>
      ))}
    </div>
  );
}

import { cn } from "@/lib/utils";

export function MiniStepIndicator() {
  return (
    <div className="mt-4 flex items-center gap-1.5">
      {[1, 2, 3, 4].map((step) => (
        <div key={step} className="flex items-center gap-1.5">
          <div className={cn(
            "flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold",
            step <= 2
              ? "bg-[var(--p-accent-400)] text-[var(--p-ink-950)]"
              : "border border-border text-muted-foreground"
          )}>
            {step}
          </div>
          {step < 4 && <div className="h-px w-3 bg-border" />}
        </div>
      ))}
    </div>
  );
}

export function MiniReportPreview() {
  return (
    <div className="mt-4 rounded-lg border border-border bg-muted/30 p-3">
      <div className="flex items-center gap-2 mb-2">
        <div className="h-1 w-8 rounded-full" style={{ backgroundColor: "var(--scope-1)" }} />
        <div className="h-1 w-12 rounded-full" style={{ backgroundColor: "var(--scope-2)" }} />
        <div className="h-1 w-20 rounded-full" style={{ backgroundColor: "var(--scope-3)" }} />
      </div>
      <div className="flex gap-2">
        <div className="h-1 w-full rounded-full bg-muted" />
        <div className="h-1 w-3/4 rounded-full bg-muted" />
      </div>
      <p className="mt-2 text-[11px] font-mono text-muted-foreground">CSRD: 2025</p>
    </div>
  );
}
