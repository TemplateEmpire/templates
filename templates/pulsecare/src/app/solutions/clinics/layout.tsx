import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/clinics/" },
  title: `Clinics & Group Practices | ${SITE_CONFIG.name}`,
  description:
    "Streamline your clinic with online scheduling, patient portal, built-in telehealth, and revenue cycle management, starting at $149/mo.",
};

export default function ClinicsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
