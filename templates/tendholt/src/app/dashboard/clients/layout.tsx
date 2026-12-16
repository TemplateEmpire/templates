import type { Metadata } from "next";
export const metadata: Metadata = { title: "Clients", robots: { index: false, follow: false } };
export default function ClientsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
