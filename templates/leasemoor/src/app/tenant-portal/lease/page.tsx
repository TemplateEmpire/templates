/* DEMO_CONTENT
 * Sample lease record — landlord/tenant names, contact email, property address,
 * and figures are all fictional placeholders used to populate the tenant-portal
 * lease demo. Replace with real data before publishing. See DEMO_CONTENT.md for
 * the replacement checklist.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText, Calendar, MapPin, DollarSign, User } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "My Lease",
  description: "View your current lease terms, renewal dates, and property details.",
  alternates: { canonical: "/tenant-portal/lease/" },
};

const LEASE_DETAILS = {
  property: "1240 Skyline Drive, Unit 42A",
  city: "San Francisco, CA 94107",
  landlord: "Sarah Mitchell",
  landlordEmail: "sarah.mitchell@leasemoor.example",
  landlordPhone: "+1 (415) 813-0118",
  leaseStart: "March 1, 2024",
  leaseEnd: "February 28, 2025",
  monthlyRent: "$4,200",
  securityDeposit: "$8,400",
  lateFee: "$50 after the 5th",
  petDeposit: "$500 (refundable)",
  parking: "2 assigned spaces (included)",
  utilities: "Tenant pays electric & internet. Landlord pays water, trash, gas.",
};

export default function TenantLeasePage() {
  return (
    <DashboardShell
      heading="My Lease"
      description="Current lease agreement details"
      actions={
        <Link href="/tenant-portal/">
          <Button size="sm" variant="outline">
            <ArrowLeft size={14} aria-hidden="true" />
            Back to portal
          </Button>
        </Link>
      }
    >
      <div className="max-w-2xl space-y-6">
        {/* Status */}
        <div className="flex items-center gap-3">
          <Badge variant="success">Active</Badge>
          <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>
            Expires in 34 days
          </span>
        </div>

        {/* Property */}
        <section
          className="rounded-2xl border p-6"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <MapPin size={15} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
            <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Property</h2>
          </div>
          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{LEASE_DETAILS.property}</p>
          <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>{LEASE_DETAILS.city}</p>
        </section>

        {/* Lease terms */}
        <section
          className="rounded-2xl border p-6"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <FileText size={15} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
            <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Lease Terms</h2>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: Calendar, label: "Start date", value: LEASE_DETAILS.leaseStart },
              { icon: Calendar, label: "End date", value: LEASE_DETAILS.leaseEnd },
              { icon: DollarSign, label: "Monthly rent", value: LEASE_DETAILS.monthlyRent },
              { icon: DollarSign, label: "Security deposit", value: LEASE_DETAILS.securityDeposit },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label}>
                <dt className="text-xs flex items-center gap-1.5 mb-1" style={{ color: "var(--text-tertiary)" }}>
                  <Icon size={12} aria-hidden="true" /> {label}
                </dt>
                <dd className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 pt-4 border-t space-y-2" style={{ borderColor: "var(--scrim-white-06)" }}>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Late fee: {LEASE_DETAILS.lateFee}</p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Pet deposit: {LEASE_DETAILS.petDeposit}</p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Parking: {LEASE_DETAILS.parking}</p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Utilities: {LEASE_DETAILS.utilities}</p>
          </div>
        </section>

        {/* Landlord contact */}
        <section
          className="rounded-2xl border p-6"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <User size={15} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
            <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Landlord Contact</h2>
          </div>
          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{LEASE_DETAILS.landlord}</p>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{LEASE_DETAILS.landlordEmail} &middot; {LEASE_DETAILS.landlordPhone}</p>
        </section>
      </div>
    </DashboardShell>
  );
}
