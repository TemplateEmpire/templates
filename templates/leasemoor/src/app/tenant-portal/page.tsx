import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Wrench, DollarSign, FolderOpen, User, ArrowRight } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";

export const metadata: Metadata = {
  title: "Tenant Portal",
  description: "Self-service portal for tenants to manage their lease, payments, and requests.",
  alternates: { canonical: "/tenant-portal/" },
};

const PORTAL_LINKS = [
  { label: "My Lease", description: "View lease terms, renewal dates, and landlord contact info.", href: "/tenant-portal/lease/", icon: FileText },
  { label: "Maintenance", description: "Submit a request or check the status of an existing ticket.", href: "/tenant-portal/maintenance/", icon: Wrench },
  { label: "Payments", description: "View payment history and make a rent payment online.", href: "/tenant-portal/payments/", icon: DollarSign },
  { label: "Documents", description: "Access your lease agreement, move-in inspection, and receipts.", href: "/tenant-portal/documents/", icon: FolderOpen },
  { label: "Profile", description: "Update your contact information and notification preferences.", href: "/tenant-portal/profile/", icon: User },
];

export default function TenantPortalPage() {
  return (
    <DashboardShell
      heading="Tenant Portal"
      description="Welcome back, Rachel. Here is your rental overview."
    >
      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Next payment", value: "Feb 1, 2025", color: "var(--text-primary)" },
          { label: "Amount due", value: "$4,200", color: "var(--brand-accent-text)" },
          { label: "Lease expires", value: "Feb 28, 2025", color: "var(--status-pending-text)" },
          { label: "Open requests", value: "1", color: "var(--status-danger)" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="rounded-2xl border p-4"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <p className="text-xs mb-2" style={{ color: "var(--text-tertiary)" }}>{label}</p>
            <p className="font-display text-xl font-bold" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Navigation cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {PORTAL_LINKS.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group rounded-2xl border p-5 transition-colors"
              style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl mb-4"
                style={{ background: "var(--brand-accent-subtle)" }}
              >
                <Icon size={20} style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
                {link.label}
              </h3>
              <p className="text-xs leading-relaxed mb-3" style={{ color: "var(--text-secondary)" }}>
                {link.description}
              </p>
              <span
                className="text-xs flex items-center gap-1 group-hover:gap-2 transition-all"
                style={{ color: "var(--brand-accent-text)" }}
              >
                Open <ArrowRight size={12} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </DashboardShell>
  );
}
