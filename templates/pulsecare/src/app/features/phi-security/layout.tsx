import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/features/phi-security/" },
  title: `Patient data security | ${SITE_CONFIG.name}`,
  description:
    "PHI masking, role-based access control, encryption and complete audit trails.",
};

export default function PhiSecurityLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
