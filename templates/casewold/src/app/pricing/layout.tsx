import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/pricing/" }, title: "Pricing", description: "Simple, scalable pricing for Casewold legal practice management software." };
export default function PricingLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
