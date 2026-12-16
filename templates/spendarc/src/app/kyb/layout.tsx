import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/kyb/" },
  title: "Business Verification",
  description:
    `Complete your KYB (Know Your Business) verification to unlock all ${SITE_CONFIG.name} features.`,
};

export default function KybLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
