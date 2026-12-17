import type { Metadata } from "next";
import { BillingContent } from "@/components/dashboard/billing-content";

export const metadata: Metadata = { title: "Billing" };

export default function BillingPage() {
  return <BillingContent />;
}
