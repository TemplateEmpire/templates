import type { Metadata } from "next";
export const metadata: Metadata = { title: "Fuel Management", robots: { index: false, follow: false } };
export default function FuelLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
