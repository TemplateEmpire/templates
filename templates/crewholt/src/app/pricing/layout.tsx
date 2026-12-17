import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/pricing/" }, title: "Pricing", description: "Simple, transparent pricing for Crewholt HR and people operations software." };
export default function PricingLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
