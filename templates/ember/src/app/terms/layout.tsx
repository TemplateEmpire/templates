import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `${SITE_CONFIG.name} Terms of Service: the agreement governing your use of our platform.`,
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
