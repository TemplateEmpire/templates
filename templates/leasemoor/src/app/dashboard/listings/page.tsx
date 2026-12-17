import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Map } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import PropertyCard from "@/components/dashboard/property-card";
import MapPlaceholder from "@/components/dashboard/map-placeholder";
import { Button } from "@/components/ui/button";
import { PROPERTIES } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Listings",
  description: "Manage your active, pending, and sold listings.",
};

const STATUS_FILTERS = ["All", "Active", "Pending", "Sold", "Off-Market"] as const;

export default function ListingsPage() {
  return (
    <DashboardShell
      heading="Listings"
      description={`${PROPERTIES.length} properties in your portfolio`}
      actions={
        <div className="flex items-center gap-3">
          <Link href="/dashboard/empty/">
            <Button size="sm" variant="outline">
              <Map size={14} aria-hidden="true" />
              Map view
            </Button>
          </Link>
          <Button size="sm">
            <Plus size={14} aria-hidden="true" />
            New listing
          </Button>
        </div>
      }
    >
      {/* Filter bar */}
      <nav aria-label="Filter listings by status" className="flex gap-2 flex-wrap mb-6">
        {STATUS_FILTERS.map((filter, i) => (
          <button
            key={filter}
            type="button"
            aria-pressed={i === 0}
            aria-label={filter === "All" ? "Show all listings" : `Filter by ${filter} listings`}
            className="px-3.5 py-1.5 min-h-[44px] rounded-full text-xs font-medium border transition-colors"
            style={{
              background: i === 0 ? "var(--brand-accent-subtle)" : "var(--bg-surface)",
              borderColor: i === 0 ? "var(--brand-accent)" : "var(--scrim-white-08)",
              color: i === 0 ? "var(--brand-accent-text)" : "var(--text-secondary)",
            }}
          >
            {filter}
          </button>
        ))}
      </nav>

      {/* Property grid */}
      <section aria-label="Property listing cards">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {PROPERTIES.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </section>

      {/* Map section */}
      <section className="mt-8" aria-labelledby="map-section-heading">
        <h2
          id="map-section-heading"
          className="text-sm font-semibold mb-3"
          style={{ color: "var(--text-primary)" }}
        >
          Portfolio map
        </h2>
        <MapPlaceholder />
      </section>
    </DashboardShell>
  );
}
