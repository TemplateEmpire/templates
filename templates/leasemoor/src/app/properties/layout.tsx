import type { Metadata } from "next";
export const metadata: Metadata = { title: "Properties", description: "Browse properties managed on the Leasemoor platform." };
export default function PropertiesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
