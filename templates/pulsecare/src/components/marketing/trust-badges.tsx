import type { LucideIcon } from "lucide-react";
import { Activity, CheckCircle, Lock, Server, Shield } from "lucide-react";

import { SITE_CONFIG } from "@/config/site";
import { cn } from "@/lib/utils";

interface BadgeConfig {
  icon: LucideIcon;
  label: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  /** When set, the badge only renders if the named compliance flag is true */
  gate?: "hipaaEnabled" | "soc2Enabled";
}

const BADGES: BadgeConfig[] = [
  {
    icon: Shield,
    label: "HIPAA Compliant",
    colorClass: "text-primary dark:text-primary",
    bgClass: "bg-primary/10 dark:bg-primary/40",
    borderClass: "border-primary/20 dark:border-primary/40",
    gate: "hipaaEnabled",
  },
  {
    icon: CheckCircle,
    label: "SOC 2 Type II",
    colorClass: "text-primary dark:text-primary",
    bgClass: "bg-primary/10 dark:bg-primary/40",
    borderClass: "border-primary/20 dark:border-primary/40",
    gate: "soc2Enabled",
  },
  {
    icon: Lock,
    label: "HITRUST Certified",
    colorClass: "text-primary dark:text-primary",
    bgClass: "bg-primary/10 dark:bg-primary/40",
    borderClass: "border-primary/20 dark:border-primary/40",
    gate: "hipaaEnabled",
  },
  {
    icon: Activity,
    label: "99.9% Uptime",
    colorClass: "text-primary dark:text-primary",
    bgClass: "bg-primary/10 dark:bg-primary/40",
    borderClass: "border-primary/20 dark:border-primary/40",
    gate: "soc2Enabled",
  },
  {
    icon: Server,
    label: "HL7 FHIR",
    colorClass: "text-muted-foreground dark:text-muted-foreground",
    bgClass: "bg-muted/80 dark:bg-muted/40",
    borderClass: "border-border dark:border-border",
    gate: "hipaaEnabled",
  },
];

export function TrustBadges({ className }: { className?: string }) {
  const visibleBadges = BADGES.filter((badge) => {
    if (!badge.gate) return true;
    return SITE_CONFIG.compliance[badge.gate];
  });

  return (
    <div
      className={cn("flex flex-wrap items-center gap-2", className)}
      role="list"
      aria-label="Compliance and trust certifications"
    >
      {visibleBadges.map(({ icon: Icon, label, colorClass, bgClass, borderClass }) => (
        <span
          key={label}
          role="listitem"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
            bgClass,
            borderClass,
            colorClass
          )}
        >
          <Icon className="h-3 w-3" aria-hidden="true" />
          {label}
        </span>
      ))}
    </div>
  );
}
