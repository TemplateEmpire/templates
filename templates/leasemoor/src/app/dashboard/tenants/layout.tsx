import type { Metadata } from "next";
export const metadata: Metadata = { title: "Tenants", robots: { index: false, follow: false } };
export default function TenantsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
