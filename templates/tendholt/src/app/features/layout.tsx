import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/features/" }, title: "Features", description: "Explore Tendholt's scheduling, payment processing, client management, and review collection features." };
export default function FeaturesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
