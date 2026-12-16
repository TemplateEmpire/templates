import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHIPMENTS, DRIVERS, ROUTES, VEHICLES } from "@/lib/mock-data";
import { TrackingView } from "./tracking-view";

export function generateStaticParams() {
  return SHIPMENTS.map((s) => ({ trackingId: s.trackingId }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ trackingId: string }>;
}): Promise<Metadata> {
  const { trackingId } = await params;
  const shipment = SHIPMENTS.find((s) => s.trackingId === trackingId);
  if (!shipment) return { title: "Track your delivery" };
  return {
    title: `Tracking ${shipment.trackingId}`,
    description: `Live tracking for ${shipment.description}: ${shipment.originCity} to ${shipment.destinationCity}.`,
    alternates: { canonical: `/track/${trackingId}/` },
    robots: { index: false, follow: false },
  };
}

export default async function TrackingPage({
  params,
}: {
  params: Promise<{ trackingId: string }>;
}) {
  const { trackingId } = await params;
  const shipment = SHIPMENTS.find((s) => s.trackingId === trackingId);
  if (!shipment) notFound();

  const route = shipment.routeId
    ? ROUTES.find((r) => r.id === shipment.routeId) ?? null
    : null;
  const driver = route ? DRIVERS.find((d) => d.id === route.driverId) ?? null : null;
  const vehicle = route
    ? VEHICLES.find((v) => v.id === route.vehicleId) ?? null
    : null;

  return (
    <TrackingView
      shipment={shipment}
      driver={driver}
      vehicle={vehicle}
    />
  );
}
