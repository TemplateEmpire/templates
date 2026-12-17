import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/sustainability/" }, title: "Sustainability", description: "How Noir chooses cloth, works with makers, and environmental impact." };
export default function SustainabilityLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
