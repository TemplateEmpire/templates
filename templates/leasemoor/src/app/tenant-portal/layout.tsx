import type { Metadata } from "next";
export const metadata: Metadata = { title: "Tenant Portal", description: "Manage rent payments, maintenance requests, and documents through the Leasemoor tenant portal." };
export default function TenantPortalLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
