import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/pricing/" }, title: "Pricing", description: "Simple, usage-based pricing for Cortex AI agent infrastructure." };
export default function PricingLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
