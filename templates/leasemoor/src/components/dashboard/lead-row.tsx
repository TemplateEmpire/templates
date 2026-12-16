import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { Lead, LeadStatus, LeadSource } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  viewing: "Viewing",
  offer: "Offer",
  closed: "Closed",
  lost: "Lost",
};

const STATUS_VARIANTS: Record<LeadStatus, "success" | "warning" | "info" | "muted" | "default" | "destructive" | "secondary" | "outline"> = {
  new: "default",
  contacted: "info",
  viewing: "warning",
  offer: "success",
  closed: "success",
  lost: "muted",
};

const SOURCE_LABELS: Record<LeadSource, string> = {
  web: "Web",
  referral: "Referral",
  zillow: "Zillow",
  mls: "MLS",
  direct: "Direct",
};

const INTEREST_COLORS = [
  "var(--text-tertiary)",
  "var(--status-off)",
  "var(--status-pending)",
  "var(--status-active)",
  "var(--brand-accent)",
];

interface LeadRowProps {
  lead: Lead;
  className?: string;
}

export default function LeadRow({ lead, className }: LeadRowProps) {
  return (
    <div
      className={cn(
        "flex items-start sm:items-center gap-4 rounded-xl border px-4 py-3.5 transition-colors hover:border-[var(--scrim-white-14)]",
        className,
      )}
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--scrim-white-08)",
      }}
    >
      {/* Avatar */}
      <Avatar size="md">
        <AvatarFallback style={{ background: "var(--bg-elevated)", color: "var(--text-primary)" }}>
          {lead.initials}
        </AvatarFallback>
      </Avatar>

      {/* Primary info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <p
            className="text-sm font-semibold leading-none"
            style={{ color: "var(--text-primary)" }}
          >
            {lead.name}
          </p>
          <Badge variant={STATUS_VARIANTS[lead.status]} className="text-[10px] py-0">
            {STATUS_LABELS[lead.status]}
          </Badge>
        </div>
        {lead.propertyTitle && (
          <p className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
            {lead.propertyTitle}
          </p>
        )}
        <p className="text-xs mt-0.5" style={{ color: "var(--text-tertiary)" }}>
          {lead.email}
        </p>
      </div>

      {/* Meta */}
      <div className="hidden sm:flex flex-col items-end gap-1.5 shrink-0 text-right">
        <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: "var(--bg-elevated)", color: "var(--text-secondary)" }}>
          {SOURCE_LABELS[lead.source]}
        </span>
        <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>
          {lead.lastContact}
        </p>
      </div>

      {/* Interest level dots */}
      <div
        className="hidden md:flex items-center gap-1 shrink-0"
        role="img"
        aria-label={`Interest level ${lead.interestLevel} out of 5`}
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className="h-2 w-2 rounded-full"
            style={{ background: i < lead.interestLevel ? INTEREST_COLORS[lead.interestLevel - 1] : "var(--scrim-white-08)" }}
          />
        ))}
      </div>
    </div>
  );
}
