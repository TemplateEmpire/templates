import type { Metadata } from "next";
export const metadata: Metadata = { title: "Maintenance", robots: { index: false, follow: false } };
export default function MaintenanceLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
