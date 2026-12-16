import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHIPMENTS } from "@/lib/mock-data";
import { PodCapture } from "./pod-capture";

export function generateStaticParams() {
  // Only generate for shipments that are still in motion — completed
  // orders don't need a POD workflow page.
  return SHIPMENTS.filter(
    (s) => s.status !== "delivered" && s.status !== "failed",
  ).map((s) => ({ shipmentId: s.trackingId }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ shipmentId: string }>;
}): Promise<Metadata> {
  const { shipmentId } = await params;
  return {
    title: `POD · ${shipmentId}`,
    description: "Capture proof of delivery.",
    robots: { index: false, follow: false },
  };
}

export default async function PodPage({
  params,
}: {
  params: Promise<{ shipmentId: string }>;
}) {
  const { shipmentId } = await params;
  const shipment = SHIPMENTS.find((s) => s.trackingId === shipmentId);
  if (!shipment) notFound();
  return <PodCapture shipment={shipment} />;
}
