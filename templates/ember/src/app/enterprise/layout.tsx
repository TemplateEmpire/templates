import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Enterprise",
  description: "Enterprise-grade marketing automation with SSO, audit logs, SLA guarantees, and dedicated infrastructure.",
};

export default function EnterpriseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
