import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/hospitals/" },
  title: `Hospitals & Health Systems | ${SITE_CONFIG.name}`,
  description:
    "Enterprise-grade EHR integration, department-level access controls, multi-location scheduling, and HITRUST CSF certification for health systems.",
};

export default function HospitalsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
