import type { Metadata } from "next";
import { UserPlus } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TENANTS } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tenant Directory",
  description: "Manage all tenants across your property portfolio.",
};

const STATUS_COLORS: Record<string, string> = {
  current: "success",
  late: "destructive",
  notice: "warning",
  vacated: "muted",
};

export default function TenantsPage() {
  return (
    <DashboardShell
      heading="Tenant Directory"
      description={`${TENANTS.length} tenants across your portfolio`}
      actions={
        <Button size="sm">
          <UserPlus size={14} aria-hidden="true" />
          Add tenant
        </Button>
      }
    >
      {/* Status summary */}
      <div className="flex flex-wrap gap-3 mb-6">
        {(["current", "late", "notice", "vacated"] as const).map((status) => {
          const count = TENANTS.filter((t) => t.status === status).length;
          return (
            <div
              key={status}
              className="flex items-center gap-2 rounded-xl border px-4 py-2"
              style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
            >
              <Badge variant={STATUS_COLORS[status] as "success" | "destructive" | "warning" | "muted"} className="capitalize text-xs">
                {status}
              </Badge>
              <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{count}</span>
            </div>
          );
        })}
      </div>

      {/* Tenant list */}
      <section
        aria-label="Tenant list"
        className="rounded-2xl border overflow-hidden"
        style={{ borderColor: "var(--scrim-white-08)" }}
      >
        {TENANTS.map((t, i) => (
          <div
            key={t.id}
            className="flex items-center gap-4 px-5 py-4"
            style={{
              background: i % 2 === 0 ? "var(--bg-surface)" : "var(--bg-elevated)",
              borderTop: i > 0 ? "1px solid var(--scrim-white-06)" : undefined,
            }}
          >
            <Avatar>
              <AvatarFallback style={{ background: t.status === "late" ? "var(--glow-danger-soft)" : "var(--brand-accent-subtle)" }}>
                {t.initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {t.name}
                </p>
                <Badge variant={STATUS_COLORS[t.status] as "success" | "destructive" | "warning" | "muted"} className="capitalize text-xs shrink-0">
                  {t.status}
                </Badge>
              </div>
              <p className="text-xs truncate" style={{ color: "var(--text-tertiary)" }}>
                {t.propertyAddress}, Unit {t.unit} &middot; {t.email}
              </p>
            </div>
            <div className="hidden sm:block text-right shrink-0">
              <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                {formatCurrency(t.monthlyRent)}/mo
              </p>
              <p className="text-xs" style={{ color: t.balance > 0 ? "var(--status-danger-text)" : "var(--text-tertiary)" }}>
                {t.balance > 0 ? `${formatCurrency(t.balance)} outstanding` : "Paid in full"}
              </p>
            </div>
          </div>
        ))}
      </section>
    </DashboardShell>
  );
}
