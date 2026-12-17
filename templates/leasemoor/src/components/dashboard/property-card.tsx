import Link from "next/link";
import { Bed, Bath, Maximize2, MapPin, Clock } from "lucide-react";
import { PropertyArt } from "@/components/ui/property-art";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Property, PropertyStatus } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

const STATUS_LABELS: Record<PropertyStatus, string> = {
  active: "Active",
  pending: "Pending",
  sold: "Sold",
  "off-market": "Off Market",
};

const STATUS_VARIANTS: Record<PropertyStatus, "success" | "warning" | "info" | "muted"> = {
  active: "success",
  pending: "warning",
  sold: "info",
  "off-market": "muted",
};

interface PropertyCardProps {
  property: Property;
  href?: string;
}

export default function PropertyCard({ property, href = "/dashboard/property-detail/" }: PropertyCardProps) {
  return (
    <Link href={href} className="group block">
      <article
        className="rounded-2xl border overflow-hidden transition-all duration-300 hover:border-[var(--scrim-white-16)] hover:-translate-y-0.5"
        style={{
          background: "var(--bg-surface)",
          borderColor: "var(--scrim-white-08)",
        }}
      >
        {/* Image area */}
        <div
          className="relative h-44 overflow-hidden"
          aria-hidden="true"
        >
          <PropertyArt variant={property.art} />

          {/* Status badge overlay */}
          <div className="absolute top-3 left-3">
            <Badge variant={STATUS_VARIANTS[property.status]} className="on-art">
              {STATUS_LABELS[property.status]}
            </Badge>
          </div>

          {/* Days on market */}
          {property.status === "active" && (
            <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full px-2 py-0.5 text-xs" style={{ background: "var(--scrim-black-50)", color: "var(--text-secondary)" }}>
              <Clock size={10} />
              {property.daysOnMarket}d
            </div>
          )}
        </div>

        {/* Card body */}
        <div className="p-4">
          {/* Price */}
          <p
            className="font-display text-xl font-bold mb-1"
            style={{ color: "var(--text-primary)" }}
          >
            {formatCurrency(property.price)}
          </p>

          {/* Title */}
          <h3
            className="text-sm font-medium leading-snug mb-1 line-clamp-1"
            style={{ color: "var(--text-primary)" }}
          >
            {property.title}
          </h3>

          {/* Address */}
          <div className="flex items-center gap-1 mb-3">
            <MapPin size={11} style={{ color: "var(--text-tertiary)" }} aria-hidden="true" />
            <p className="text-xs line-clamp-1" style={{ color: "var(--text-secondary)" }}>
              {property.address}, {property.city}
            </p>
          </div>

          {/* Specs */}
          <div
            className="flex items-center gap-4 pt-3 border-t text-xs"
            style={{ borderColor: "var(--scrim-white-07)", color: "var(--text-secondary)" }}
          >
            <span className="flex items-center gap-1">
              <Bed size={12} aria-hidden="true" />
              <span aria-label={`${property.bedrooms} bedrooms`}>{property.bedrooms} bd</span>
            </span>
            <span className="flex items-center gap-1">
              <Bath size={12} aria-hidden="true" />
              <span aria-label={`${property.bathrooms} bathrooms`}>{property.bathrooms} ba</span>
            </span>
            <span className="flex items-center gap-1">
              <Maximize2 size={12} aria-hidden="true" />
              <span aria-label={`${property.sqft.toLocaleString("en-US")} square feet`}>{property.sqft.toLocaleString("en-US")} ft²</span>
            </span>
          </div>

          {/* Agent */}
          <div
            className="flex items-center gap-2 mt-3 pt-3 border-t"
            style={{ borderColor: "var(--scrim-white-07)" }}
          >
            <Avatar size="sm">
              <AvatarFallback
                style={{ background: property.accentColor, color: "var(--on-accent)", fontSize: "10px" }}
              >
                {property.agentInitials}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {property.agent}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
