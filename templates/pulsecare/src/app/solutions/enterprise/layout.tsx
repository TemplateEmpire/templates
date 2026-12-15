import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/enterprise/" },
  title: "Enterprise",
  description: `${SITE_CONFIG.name} Enterprise: custom deployments, dedicated infrastructure, and white-glove onboarding for large health systems.`,
};

export default function EnterpriseLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
