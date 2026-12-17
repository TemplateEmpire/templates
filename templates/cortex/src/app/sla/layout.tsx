import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/sla/" }, title: "Service Level Agreement", description: "Cortex's service level commitments, uptime guarantees, and incident response." };
export default function SlaLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
