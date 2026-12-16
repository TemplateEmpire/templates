import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/security/" }, title: "Security", description: "Tendholt's security architecture and data protection for service businesses." };
export default function SecurityLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
