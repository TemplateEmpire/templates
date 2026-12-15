import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/features/patient-portal/" },
  title: `Patient Portal | ${SITE_CONFIG.name}`,
  description:
    "A mobile-first patient portal with secure messaging, lab results, telehealth visits, prescription refills, and biometric authentication.",
};

export default function PatientPortalLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
