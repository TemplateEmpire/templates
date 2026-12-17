import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { EnterpriseContent } from "@/components/sections/enterprise-content";

export const metadata: Metadata = {
  title: "Enterprise",
  description:
    "Single sign-on, data residency, role-based access, audit logs and an uptime SLA for production agents.",
};

export default function EnterprisePage() {
  return (
    <SiteShell>
      <EnterpriseContent />
    </SiteShell>
  );
}
