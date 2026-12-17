import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/features/" }, title: "Features", description: "Explore Cortex's AI agent orchestration, monitoring, and governance features." };
export default function FeaturesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
