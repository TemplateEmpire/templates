import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/enterprise/" }, title: "Enterprise", description: "Routewold enterprise: custom deployments, dedicated support, and SLA guarantees for large logistics operations." };
export default function EnterpriseLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
