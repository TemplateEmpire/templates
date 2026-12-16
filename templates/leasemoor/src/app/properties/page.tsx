import type { Metadata } from "next";
import Link from "next/link";
import { Search, SlidersHorizontal, Bed, Bath, Ruler } from "lucide-react";
import SiteShell from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { PropertyArt } from "@/components/ui/property-art";
import { Badge } from "@/components/ui/badge";
import { PROPERTIES } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Properties",
  description: "Browse available properties managed on the Leasemoor platform.",
  alternates: { canonical: "/properties/" },
};

const PROPERTY_TYPES = ["All", "House", "Condo", "Apartment", "Townhouse", "Commercial"] as const;

export default function PropertiesPage() {
  const active = PROPERTIES.filter((p) => p.status === "active");
  return (
    <SiteShell>
      <div>
        {/* Header + Search */}
        <section
          className="section-py px-4 border-b"
          style={{ borderColor: "var(--scrim-white-06)" }}
        >
          <div className="mx-auto max-w-5xl">
            <h1
              className="font-display text-(length:--step-4) font-bold tracking-tight mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              Browse Properties
            </h1>
            <p className="text-base mb-8" style={{ color: "var(--text-secondary)" }}>
              {PROPERTIES.length} properties &middot; {active.length} active listings
            </p>

            {/* Search bar */}
            <div
              className="flex items-center gap-3 rounded-2xl border p-2"
              style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
            >
              <div className="flex items-center gap-2 flex-1 px-3">
                <Search size={16} style={{ color: "var(--text-tertiary)" }} aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Search by address, city, or property type..."
                  className="flex-1 bg-transparent text-sm outline-none"
                  style={{ color: "var(--text-primary)" }}
                  aria-label="Search properties"
                />
              </div>
              <Button size="sm">
                <SlidersHorizontal size={14} aria-hidden="true" />
                Filters
              </Button>
            </div>

            {/* Type filters */}
            <div className="flex gap-2 flex-wrap mt-4">
              {PROPERTY_TYPES.map((t, i) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={i === 0}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors"
                  style={{
                    background: i === 0 ? "var(--brand-accent-subtle)" : "var(--bg-surface)",
                    borderColor: i === 0 ? "var(--brand-accent)" : "var(--scrim-white-08)",
                    color: i === 0 ? "var(--brand-accent-text)" : "var(--text-secondary)",
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Property grid */}
        <section className="section-py px-4" aria-label="Property listings">
          <div className="mx-auto max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROPERTIES.map((p) => (
              <Link
                key={p.id}
                href="/properties/detail/"
                className="group block rounded-2xl border overflow-hidden transition-colors"
                style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
              >
                <div className="relative flex h-44 items-end p-3">
                  <PropertyArt variant={p.art} className="absolute inset-0" />
                  <Badge
                    variant={p.status === "active" ? "success" : p.status === "pending" ? "warning" : p.status === "sold" ? "info" : "muted"}
                    className="on-art relative capitalize text-xs"
                  >
                    {p.status}
                  </Badge>
                </div>
                <div className="p-4">
                  <p
                    className="font-semibold text-sm mb-1 group-hover:underline underline-offset-4"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {p.title}
                  </p>
                  <p className="text-xs mb-3" style={{ color: "var(--text-tertiary)" }}>
                    {p.address}, {p.city}, {p.state}
                  </p>
                  <p
                    className="font-display text-xl font-bold mb-3"
                    style={{ color: "var(--brand-accent-text)" }}
                  >
                    {formatCurrency(p.price)}
                  </p>
                  <div className="flex items-center gap-4 text-xs" style={{ color: "var(--text-secondary)" }}>
                    <span className="flex items-center gap-1">
                      <Bed size={12} aria-hidden="true" /> {p.bedrooms} bd
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath size={12} aria-hidden="true" /> {p.bathrooms} ba
                    </span>
                    <span className="flex items-center gap-1">
                      <Ruler size={12} aria-hidden="true" /> {p.sqft.toLocaleString("en-US")} sqft
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
