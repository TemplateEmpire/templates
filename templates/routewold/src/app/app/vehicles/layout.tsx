import type { Metadata } from "next";
export const metadata: Metadata = { title: "Vehicles", robots: { index: false, follow: false } };
export default function VehiclesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
