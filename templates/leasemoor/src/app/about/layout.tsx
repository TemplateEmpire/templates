import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/about/" }, title: "About", description: "Learn how Leasemoor is modernising property management for landlords, agencies, and investors." };
export default function AboutLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
