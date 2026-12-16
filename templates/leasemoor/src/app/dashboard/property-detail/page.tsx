import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Bed, Bath, Ruler, CheckCircle2, Clock3, Tag } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { PropertyArt } from "@/components/ui/property-art";
import { Badge } from "@/components/ui/badge";
import InquiryForm from "@/components/dashboard/inquiry-form";
import { formatCurrency } from "@/lib/utils";
import { PROPERTIES } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Property Detail",
  description: "Full listing details, floor plan, and lead enquiry.",
};

// Use the first property as demo subject
const PROPERTY = PROPERTIES[0];

const GALLERY = [
  { label: "Living Room", art: "living" as const },
  { label: "Primary Bedroom", art: "bedroom" as const },
  { label: "Kitchen", art: "kitchen" as const },
  { label: "Roof Terrace", art: "garden" as const },
  { label: "Building", art: "tower" as const },
];

const FEATURES = [
  "Hardwood floors throughout",
  "Updated chef's kitchen",
  "Primary suite with walk-in closet",
  "Private backyard with deck",
  "2-car garage",
  "Central AC & heating",
  "Smart home pre-wiring",
  "Corner lot with mature trees",
];

export default function PropertyDetailPage() {
  const statusBadgeVariant = {
    active: "success",
    pending: "warning",
    sold: "info",
    "off-market": "muted",
  } as const;

  return (
    <DashboardShell
      heading={PROPERTY.title}
      description={`${PROPERTY.address}, ${PROPERTY.city}, ${PROPERTY.state}`}
      actions={
        <Link href="/dashboard/listings/">
          <Button size="sm" variant="outline">
            <ArrowLeft size={14} aria-hidden="true" />
            Back to listings
          </Button>
        </Link>
      }
    >
      {/* Status + price bar */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <Badge variant={statusBadgeVariant[PROPERTY.status]} className="capitalize">
          {PROPERTY.status}
        </Badge>
        <span
          className="font-display text-2xl font-bold"
          style={{ color: "var(--text-primary)" }}
        >
          {formatCurrency(PROPERTY.price)}
        </span>
        <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
          <Clock3 size={13} className="inline mr-1" aria-hidden="true" />
          {PROPERTY.daysOnMarket} days on market
        </span>
      </div>

      {/* Gallery */}
      <section aria-labelledby="gallery-heading" className="mb-8">
        <h2 id="gallery-heading" className="sr-only">Photo gallery</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {GALLERY.map((img, i) => (
            <div
              key={img.label}
              className={`relative flex items-end overflow-hidden rounded-2xl p-3 ${i === 0 ? "col-span-2 row-span-2 min-h-48 sm:min-h-64" : "min-h-28"}`}
            >
              <PropertyArt variant={img.art} className="absolute inset-0" />
              <span className="relative rounded-full bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]">
                {img.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Detail grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — specs + description */}
        <div className="lg:col-span-2 space-y-6">
          {/* Key specs */}
          <div
            className="rounded-2xl border p-5"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <h3
              className="font-semibold text-sm mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              Property details
            </h3>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { icon: Bed, label: "Bedrooms", value: PROPERTY.bedrooms },
                { icon: Bath, label: "Bathrooms", value: PROPERTY.bathrooms },
                { icon: Ruler, label: "Square feet", value: PROPERTY.sqft.toLocaleString("en-US") },
                { icon: Tag, label: "Type", value: PROPERTY.type },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label}>
                  <dt className="text-xs mb-1 flex items-center gap-1.5" style={{ color: "var(--text-tertiary)" }}>
                    <Icon size={12} aria-hidden="true" />
                    {label}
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
            <h3 className="font-semibold text-sm mb-3" style={{ color: "var(--text-primary)" }}>
              Description
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {PROPERTY.description}
            </p>
          </div>

          {/* Features */}
          <div
            className="rounded-2xl border p-5"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <h3 className="font-semibold text-sm mb-4" style={{ color: "var(--text-primary)" }}>
              Key features
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FEATURES.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-2 text-sm"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0" style={{ color: "var(--status-active-text)" }} aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="rounded-2xl border p-5"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <h3 className="font-semibold text-sm mb-4" style={{ color: "var(--text-primary)" }}>
              Floor plan
            </h3>
            <div
              className="rounded-xl p-5"
              style={{ background: "var(--bg-elevated)" }}
            >
              <svg
                viewBox="0 0 400 220"
                className="mx-auto block w-full max-w-lg"
                role="img"
                aria-label="Floor plan: living room and kitchen on the left, three bedrooms and a bathroom on the right"
                fill="none"
                stroke="var(--brand-accent-text)"
                strokeWidth={2}
              >
                <path d="M10 10 H390 V210 H250 M220 210 H10 Z M190 10 V90 M190 118 V210 M10 130 H80 M110 130 H190 M190 90 H230 M258 90 H390 M290 90 V10 M290 130 V210 M190 130 H204 M232 130 H390" />
                <path d="M250 210 a30 30 0 0 0 -30 -30 V210 M80 130 a30 30 0 0 1 30 -30 V130 M230 90 a28 28 0 0 1 28 -28 V90 M204 130 a28 28 0 0 0 28 28 V130" strokeWidth={1} opacity={0.6} />
                <g fill="var(--text-secondary)" stroke="none" fontSize={11} textAnchor="middle">
                  <text x={100} y={68}>Living room</text>
                  <text x={100} y={175}>Kitchen</text>
                  <text x={240} y={40}>Bedroom 2</text>
                  <text x={340} y={54}>Bedroom 3</text>
                  <text x={240} y={174}>Bathroom</text>
                  <text x={340} y={175}>Primary suite</text>
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* Right — inquiry form */}
        <aside>
          <div
            className="sticky top-24 rounded-2xl border p-5"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <h3 className="font-semibold text-sm mb-1" style={{ color: "var(--text-primary)" }}>
              Request a showing
            </h3>
            <p className="text-xs mb-4" style={{ color: "var(--text-secondary)" }}>
              Listed by {PROPERTY.agent}
            </p>

            <InquiryForm />
          </div>
        </aside>
      </div>
    </DashboardShell>
  );
}
