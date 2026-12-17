import type { Metadata } from "next";
import { AnalyticsContent } from "@/components/dashboard/analytics-content";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return <AnalyticsContent />;
}
