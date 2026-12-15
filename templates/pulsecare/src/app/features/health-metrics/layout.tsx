import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/features/health-metrics/" },
  title: `Health Metrics & Clinical Intelligence | ${SITE_CONFIG.name}`,
  description:
    "Longitudinal vital sign trending, anomaly detection, risk stratification, and HL7 FHIR-compatible data export for clinical intelligence.",
};

export default function HealthMetricsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
