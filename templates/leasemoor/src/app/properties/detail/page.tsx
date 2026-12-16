"use client";

import Link from "next/link";
import { ArrowLeft, Bed, Bath, Ruler, MapPin, Calendar, Tag, CheckCircle2 } from "lucide-react";
import SiteShell from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { PropertyArt } from "@/components/ui/property-art";
import { Badge } from "@/components/ui/badge";
import { PROPERTIES } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

const PROPERTY = PROPERTIES[0];

const AMENITIES = [
  "Central air conditioning",
  "In-unit washer/dryer",
  "Hardwood floors",
  "Stainless steel appliances",
  "Walk-in closet",
  "Private balcony",
  "Secure parking (2 spaces)",
  "24-hour concierge",
  "Rooftop terrace access",
  "Pet-friendly building",
];

export default function PropertyDetailPublicPage() {
  return (
    <SiteShell>
      <div>
        {/* Back link */}
        <div className="px-4 pt-6">
          <div className="mx-auto max-w-5xl">
            <Link
              href="/properties/"
              className="inline-flex items-center gap-1.5 text-sm transition-colors"
              style={{ color: "var(--text-secondary)" }}
            >
              <ArrowLeft size={14} /> Back to listings
            </Link>
          </div>
        </div>

        {/* Gallery */}
        <section className="px-4 pt-6 pb-8" aria-label="Property gallery">
          <div className="mx-auto max-w-5xl grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Living Room", h: "min-h-48 sm:min-h-64 col-span-2 row-span-2", art: "living" as const },
              { label: "Kitchen", h: "min-h-28", art: "kitchen" as const },
              { label: "Primary Suite", h: "min-h-28", art: "bedroom" as const },
              { label: "Roof Terrace", h: "min-h-28", art: "garden" as const },
              { label: "Building", h: "min-h-28", art: "tower" as const },
            ].map((img) => (
              <div
                key={img.label}
                className={`relative flex items-end overflow-hidden rounded-2xl p-3 ${img.h}`}
              >
                <PropertyArt variant={img.art} className="absolute inset-0" />
                <span className="relative rounded-full bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]">
                  {img.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Details */}
        <section className="section-py px-4">
          <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Badge variant="success" className="capitalize">
                    {PROPERTY.status}
                  </Badge>
                  <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>
                    {PROPERTY.daysOnMarket} days on market
                  </span>
                </div>
                <h1
                  className="font-display text-(length:--step-3) font-bold tracking-tight mb-2"
                  style={{ color: "var(--text-primary)" }}
                >
                  {PROPERTY.title}
                </h1>
                <p className="flex items-center gap-1.5 text-sm" style={{ color: "var(--text-secondary)" }}>
                  <MapPin size={14} aria-hidden="true" />
                  {PROPERTY.address}, {PROPERTY.city}, {PROPERTY.state}
                </p>
              </div>

              <div
                className="font-display text-(length:--step-3) font-bold"
                style={{ color: "var(--brand-accent-text)" }}
              >
                {formatCurrency(PROPERTY.price)}
              </div>

              {/* Specs */}
              <div
                className="rounded-2xl border p-5"
                style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
              >
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { icon: Bed, label: "Bedrooms", value: PROPERTY.bedrooms },
                    { icon: Bath, label: "Bathrooms", value: PROPERTY.bathrooms },
                    { icon: Ruler, label: "Sq. Ft.", value: PROPERTY.sqft.toLocaleString("en-US") },
                    { icon: Tag, label: "Type", value: PROPERTY.type },
                    { icon: Calendar, label: "Year Built", value: PROPERTY.yearBuilt },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label}>
                      <dt className="text-xs mb-1 flex items-center gap-1.5" style={{ color: "var(--text-tertiary)" }}>
                        <Icon size={12} aria-hidden="true" /> {label}
                      </dt>
                      <dd className="font-semibold text-sm capitalize" style={{ color: "var(--text-primary)" }}>
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Description */}
              <div
                className="rounded-2xl border p-5"
                style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
              >
                <h2 className="font-semibold text-sm mb-3" style={{ color: "var(--text-primary)" }}>
                  Description
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {PROPERTY.description}
                </p>
              </div>

              {/* Amenities */}
              <div
                className="rounded-2xl border p-5"
                style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
              >
                <h2 className="font-semibold text-sm mb-4" style={{ color: "var(--text-primary)" }}>
                  Amenities
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {AMENITIES.map((a) => (
                    <li key={a} className="flex items-center gap-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                      <CheckCircle2 size={14} className="shrink-0" style={{ color: "var(--status-active-text)" }} aria-hidden="true" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Sidebar — contact */}
            <aside>
              <div
                className="sticky top-24 rounded-2xl border p-6"
                style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
              >
                <h3 className="font-semibold text-sm mb-1" style={{ color: "var(--text-primary)" }}>
                  Interested in this property?
                </h3>
                <p className="text-xs mb-5" style={{ color: "var(--text-secondary)" }}>
                  Listed by {PROPERTY.agent}
                </p>
                <form onSubmit={(e) => e.preventDefault()} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Your name"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
                    style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
                  />
                  <input
                    type="email"
                    placeholder="Email address"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
                    style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
                  />
                  <input
                    type="tel"
                    placeholder="Phone number"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
                    style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
                  />
                  <textarea
                    rows={3}
                    placeholder="Message (optional)"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none resize-none"
                    style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
                  />
                  <Button type="submit" className="w-full">
                    Request a showing
                  </Button>
                </form>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
