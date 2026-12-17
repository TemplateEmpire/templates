import type { Metadata } from "next";
export const metadata: Metadata = { alternates: { canonical: "/acceptable-use/" }, title: "Acceptable Use Policy", description: "Cortex's acceptable use policy for AI agent workloads." };
export default function AcceptableUseLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
