import type { Metadata } from "next";
export const metadata: Metadata = { title: "Drivers", robots: { index: false, follow: false } };
export default function DriversLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
