import type { Metadata } from "next";
export const metadata: Metadata = { title: "Inventory", robots: { index: false, follow: false } };
export default function InventoryLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
