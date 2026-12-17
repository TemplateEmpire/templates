import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/enterprise/" }, title: "Enterprise", description: "Cortex Enterprise: private deployments, custom SLAs, and dedicated support for AI agent fleets." };
export default function EnterpriseLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
