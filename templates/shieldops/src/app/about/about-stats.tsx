"use client";

/* DEMO_CONTENT: invented figures. Replace them before you publish. */

import { Users, Globe, Shield, Award, type LucideIcon } from "lucide-react";
import { useCountUp } from "@/hooks/use-count-up";

interface StatProps {
  icon: LucideIcon;
  label: string;
  color: string;
  /** Demo-mode rendered value (numeric stats count up on view; non-numeric snap). */
  demoEnd?: number;
  demoSuffix?: string;
  demoStatic?: string;
}

function StatTile({ icon: Icon, label, color, demoEnd, demoSuffix, demoStatic }: StatProps) {
  const counter = useCountUp({
    end: demoEnd ?? 0,
    duration: 1600,
    suffix: demoSuffix ?? "",
    triggerOnView: true,
  });

  let value: string;
  let attachRef: ((el: HTMLElement | null) => void) | undefined;
  if (demoStatic !== undefined) {
    value = demoStatic;
  } else {
    value = counter.formattedValue;
    attachRef = counter.ref;
  }

  return (
    <div ref={attachRef} className="rounded-xl border border-border bg-surface-1 p-5 text-center">
      <Icon className={`h-6 w-6 mx-auto mb-2 ${color}`} />
      <div className={`text-3xl font-bold font-mono ${color} mb-1`}>{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

export function AboutStats() {
  return (
    <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <StatTile icon={Users}  label="Enterprise customers" color="text-primary" demoEnd={2000} demoSuffix="+" />
      <StatTile icon={Globe}  label="Countries protected"   color="text-info"    demoEnd={140}  demoSuffix="+" />
      <StatTile icon={Shield} label="Events/day processed"  color="text-warning" demoStatic="10T+" />
      <StatTile icon={Award}  label="Team members globally" color="text-safe"    demoEnd={400}  demoSuffix="+" />
    </section>
  );
}
