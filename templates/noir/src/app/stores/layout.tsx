import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/stores/" }, title: "Stores", description: "Noir flagship and partner store locations." };
export default function StoresLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
