import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/security/" }, title: "Security", description: "Rift's security architecture, data protection, and platform integrity for competitive gaming." };
export default function SecurityLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
