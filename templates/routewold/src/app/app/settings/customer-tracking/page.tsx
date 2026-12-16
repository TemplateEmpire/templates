import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { CustomerTrackingConfig } from "./customer-tracking-config";

export const metadata: Metadata = {
  title: "Customer tracking",
  description: "White-label the public shipment-tracking page shown to your customers.",
};

export default function CustomerTrackingPage() {
  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Customer tracking"
        description="White-label the public tracking page your customers see when they follow a shipment link. Changes preview live on the right."
      />

      <CustomerTrackingConfig />
    </div>
  );
}
