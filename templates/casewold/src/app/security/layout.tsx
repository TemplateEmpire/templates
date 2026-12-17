import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/security/" }, title: "Security", description: "Casewold's security architecture, data protection, and compliance certifications." };
export default function SecurityLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
