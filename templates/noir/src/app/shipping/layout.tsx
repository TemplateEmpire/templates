import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/shipping/" }, title: "Shipping", description: "Noir shipping options, delivery times, and international shipping." };
export default function ShippingLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
