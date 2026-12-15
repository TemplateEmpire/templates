import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/features/phi-security/" },
  title: `HIPAA Security & PHI Protection | ${SITE_CONFIG.name}`,
  description:
    "HIPAA-compliant PHI masking, role-based access control, AES-256 encryption, SOC 2 Type II certification, and complete audit trails.",
};

export default function PhiSecurityLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
