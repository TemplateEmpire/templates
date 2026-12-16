import type { Metadata } from "next";
export const metadata: Metadata = { title: "Warehouse", robots: { index: false, follow: false } };
export default function WarehouseLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
