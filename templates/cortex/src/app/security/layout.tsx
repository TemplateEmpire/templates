import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/security/" }, title: "Security", description: "Cortex's security architecture, data isolation and access controls." };
export default function SecurityLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
