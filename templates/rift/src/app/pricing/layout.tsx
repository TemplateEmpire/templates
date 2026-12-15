import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/pricing/" }, title: "Pricing", description: "Simple, scalable pricing for Rift esports management software." };
export default function PricingLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
